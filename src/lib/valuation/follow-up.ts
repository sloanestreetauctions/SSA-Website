import "server-only";
import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { settings } from "@/content";
import { command, storeConfigured } from "@/lib/booking/store";

/**
 * VALUATION FOLLOW-UP — so no valuation request is forgotten.
 * Each request sent from the website is noted in the small shared store with
 * only its reference, the type of item, the sender's first name and when it
 * came in (no email address, phone or description). Anything not marked as
 * answered after 5 days is listed, each with its "Mark as answered" link,
 * in a reminder email to the same inbox, sent each morning it is due and again
 * every 5 days, for up to 30 days, after which it is forgotten.
 */

const DAY = 86_400_000;
export const REMIND_AFTER_DAYS = 5;
const GIVE_UP_AFTER_DAYS = 30;
const OPEN = "valuation:open";
const item = (ref: string) => `valuation:${ref}`;
const reminded = (ref: string) => `valuation:reminded:${ref}`;

export type OpenRequest = { ref: string; item: string; firstName: string; at: number };

function secret(): Buffer {
  const base = process.env.VALUATION_LINK_SECRET?.trim() || process.env.CRON_SECRET?.trim() || process.env.RESEND_API_KEY?.trim() || "";
  if (!base) throw new Error("No secret available to sign valuation links.");
  return createHash("sha256").update(`ssa-valuation-links|${base}`).digest();
}
const sign = (ref: string) => createHmac("sha256", secret()).update(`answered|${ref}`).digest("base64url").slice(0, 32);

export function verifyAnswered(ref: string, token: string) {
  try {
    const expected = Buffer.from(sign(ref));
    const given = Buffer.from(token || "");
    return given.length === expected.length && timingSafeEqual(given, expected);
  } catch {
    return false;
  }
}

export function answeredLink(origin: string, ref: string) {
  return `${origin}/api/valuation/answered?${new URLSearchParams({ ref, t: sign(ref) }).toString()}`;
}

/** Notes a new request. Never throws: a hiccup here must not stop the request itself. */
export async function track(ref: string, itemLabel: string, name: string) {
  if (!storeConfigured()) return false;
  try {
    const record: OpenRequest = { ref, item: itemLabel, firstName: name.trim().split(/\s+/)[0] ?? "", at: Date.now() };
    await command("SET", item(ref), JSON.stringify(record), "EX", (GIVE_UP_AFTER_DAYS + 5) * 86_400);
    await command("ZADD", OPEN, record.at, ref);
    return true;
  } catch (error) {
    console.error(`Valuation ${ref}: could not note it for reminders:`, error instanceof Error ? error.message : error);
    return false;
  }
}

export async function markAnswered(ref: string) {
  await command("ZREM", OPEN, ref);
  await command("DEL", item(ref), reminded(ref));
}

export async function isOpen(ref: string) {
  return (await command<number | null>("ZSCORE", OPEN, ref)) !== null;
}

/** Requests waiting more than 5 days that haven't been reminded about in the last 5 days. */
export async function dueReminders(now = Date.now()): Promise<OpenRequest[]> {
  await command("ZREMRANGEBYSCORE", OPEN, "-inf", now - GIVE_UP_AFTER_DAYS * DAY);
  const refs = await command<string[]>("ZRANGEBYSCORE", OPEN, "-inf", now - REMIND_AFTER_DAYS * DAY);
  const out: OpenRequest[] = [];
  for (const ref of refs ?? []) {
    if (await command<string | null>("GET", reminded(ref))) continue;
    const raw = await command<string | null>("GET", item(ref));
    out.push(raw ? (JSON.parse(raw) as OpenRequest) : { ref, item: "", firstName: "", at: 0 });
  }
  return out;
}

export async function noteReminded(refs: string[]) {
  // Expires just before the next 5-day mark, so a still-unanswered request is listed again then.
  for (const ref of refs) await command("SET", reminded(ref), "1", "EX", REMIND_AFTER_DAYS * 86_400 - 3_600);
}

const longDate = (ms: number) =>
  new Intl.DateTimeFormat("en-GB", { weekday: "long", day: "numeric", month: "long", timeZone: "Europe/London" }).format(new Date(ms));
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** Emails the reminder list to the valuation inbox. */
export async function sendReminder(list: OpenRequest[], origin: string) {
  const key = process.env.RESEND_API_KEY?.trim();
  const from = process.env.VALUATION_FROM?.trim().replace(/^["']|["']$/g, "");
  const to = process.env.VALUATION_TO || settings.valuationInbox || settings.generalEmail;
  if (!key || !from) throw new Error("RESEND_API_KEY and VALUATION_FROM must both be set.");
  const n = list.length;
  // Worded without "valuation request", so an Outlook rule filing those into a folder leaves reminders in the inbox.
  const subject = `Reminder: ${n} ${n === 1 ? "valuation is" : "valuations are"} waiting for a reply (over ${REMIND_AFTER_DAYS} days)`;
  const line = (r: OpenRequest) =>
    `${r.ref}${r.item ? ` · ${r.item}` : ""}${r.firstName ? ` from ${r.firstName}` : ""}${r.at ? `, received ${longDate(r.at)}` : ""}`;
  const text = [
    `These valuation requests from the website have not been marked as answered. If you have already replied, just click Mark as answered:`,
    "",
    ...list.map((r) => `${line(r)}\n  Mark as answered: ${answeredLink(origin, r.ref)}`),
    "",
    `Search your inbox for the reference (e.g. ${list[0].ref}) to find the original email with the photographs.`,
  ].join("\n");
  const html = `<div style="font-family:Georgia,serif;font-size:15px;color:#1f1e22">
<p>These valuation requests from the website have not been marked as answered. If you have already replied, just click <em>Mark as answered</em> and you won’t be reminded again.</p>
<table cellspacing="0" cellpadding="0">${list
    .map(
      (r) =>
        `<tr><td style="padding:8px 18px 8px 0;border-bottom:1px solid #eee">${esc(line(r))}</td><td style="padding:8px 0;border-bottom:1px solid #eee"><a href="${esc(answeredLink(origin, r.ref))}" style="font-family:Arial,sans-serif;font-size:13px;color:#051327">Mark as answered</a></td></tr>`,
    )
    .join("")}</table>
<p style="font-size:13px;color:#666">Search your inbox for the reference (e.g. ${esc(list[0].ref)}) to find the original email with the photographs.</p>
</div>`;
  const res = await fetch(process.env.RESEND_API_URL || "https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from, to: [to], subject, text, html }),
    signal: AbortSignal.timeout(20_000),
  });
  if (!res.ok) throw new Error(`Email service refused the reminder (${res.status}).`);
}
