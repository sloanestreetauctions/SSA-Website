import "server-only";
import { settings } from "@/content";
import { VALUATION_CATEGORIES, type ValuationFields } from "./schema";
import { EMAIL_LOGO_PNG_BASE64 } from "./email-logo";

/**
 * WHERE VALUATION REQUESTS GO
 *
 * Each request is emailed to the valuations inbox set in the editor
 * (Contact details → "Valuation requests are sent to"), with the photographs
 * attached and "Reply" going straight to the person who asked.
 *
 * Set VALUATION_DELIVERY on the host to choose how:
 *  - "none" (default): checked but not sent anywhere; the visitor is told so.
 *    Used on your own computer, so testing never sends real email.
 *  - "resend": sent through Resend (resend.com), an email-sending service.
 *    Needs RESEND_API_KEY and VALUATION_FROM, e.g.
 *    "Sloane Street Auctions <valuations@sloanestreetauctions.com>". The sending
 *    domain must be verified in Resend (a few DNS records, added by whoever
 *    manages the domain; existing email is not affected).
 *
 * Secrets live only in the host's settings, never in this code.
 * RESEND_API_URL can point at a test server; it defaults to Resend itself.
 */

export type ValuationRequest = {
  fields: ValuationFields;
  photos: { name: string; type: string; bytes: ArrayBuffer }[];
  reference: string;
  /** Link that marks this request as answered (stops the 5-day reminder). */
  answeredLink?: string;
};

export type DeliveryResult = { delivered: true } | { delivered: false; reason: "not-configured" };

export class DeliveryError extends Error {}

/**
 * How requests are delivered. Forgiving about how the setting was typed
 * (spaces, quotes, capitals). When it isn't set at all, the site sends through
 * Resend on the live host if Resend is set up (RESEND_API_KEY and VALUATION_FROM),
 * and sends nothing on your own computer.
 */
export function deliveryMode(): "none" | "resend" {
  const raw = (process.env.VALUATION_DELIVERY ?? "").trim().replace(/^["']|["']$/g, "").trim().toLowerCase();
  if (raw === "none" || raw === "resend") return raw;
  const resendReady = Boolean(process.env.RESEND_API_KEY?.trim() && process.env.VALUATION_FROM?.trim());
  if (raw === "") return process.env.VERCEL && resendReady ? "resend" : "none";
  throw new DeliveryError(`VALUATION_DELIVERY="${raw}" is not recognised (use "none" or "resend").`);
}

/** Whether requests will actually be sent (so the form can say so). Never throws. */
export function valuationDeliveryReady() {
  try {
    return deliveryMode() === "resend" && Boolean(process.env.RESEND_API_KEY?.trim() && process.env.VALUATION_FROM?.trim());
  } catch {
    return false;
  }
}

export async function deliverValuationRequest(request: ValuationRequest): Promise<DeliveryResult> {
  const mode = deliveryMode();
  if (mode === "none") {
    // Deliberately does nothing: no personal data leaves this function.
    void request;
    return { delivered: false, reason: "not-configured" };
  }
  await sendWithResend(request);
  return { delivered: true };
}

async function sendWithResend({ fields, photos, reference, answeredLink }: ValuationRequest) {
  const key = process.env.RESEND_API_KEY?.trim();
  const from = process.env.VALUATION_FROM?.trim().replace(/^["']|["']$/g, "");
  const to = process.env.VALUATION_TO || settings.valuationInbox || settings.generalEmail;
  if (!key || !from) throw new DeliveryError("RESEND_API_KEY and VALUATION_FROM must both be set.");

  const response = await fetch(process.env.RESEND_API_URL || "https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json", "Idempotency-Key": reference },
    body: JSON.stringify({
      from,
      to: [to],
      reply_to: fields.email,
      subject: `Valuation request ${reference}: ${categoryLabel(fields.category)} from ${fields.name}`,
      text: plainText(fields, photos.length, reference, answeredLink),
      html: html(fields, photos.length, reference, answeredLink),
      attachments: photos.map((p, i) => ({
        filename: safeFilename(p.name, i, p.type),
        content: Buffer.from(p.bytes).toString("base64"),
      })),
    }),
    signal: AbortSignal.timeout(25_000),
  });
  if (!response.ok) {
    const detail = await response.text().catch(() => "");
    throw new DeliveryError(`Email service refused the request (${response.status}): ${detail.slice(0, 300)}`);
  }
}

/* ------------------------------------------------------------- the email */

const categoryLabel = (value: string) => VALUATION_CATEGORIES.find((c) => c.value === value)?.label ?? value;

function rows(f: ValuationFields): [string, string][] {
  return [
    ["Name", f.name],
    ["Email", f.email],
    ["Telephone", f.phone || "Not given"],
    ["Type of item", categoryLabel(f.category)],
    ["Description", f.description],
    ["Dimensions", f.dimensions || "Not given"],
    ["History / provenance", f.history || "Not given"],
  ];
}

function plainText(f: ValuationFields, photoCount: number, reference: string, answeredLink?: string) {
  return [
    `New valuation request ${reference} from the website.`,
    "",
    ...rows(f).map(([k, v]) => `${k}: ${v}`),
    "",
    `Photographs: ${photoCount} attached.`,
    "Reply to this email to answer the sender directly.",
    ...(answeredLink ? ["", `Once you have replied, mark it as answered (stops the 5-day reminder): ${answeredLink}`] : []),
  ].join("\n");
}

const escape = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");

function html(f: ValuationFields, photoCount: number, reference: string, answeredLink?: string) {
  const tr = rows(f)
    .map(
      ([k, v]) =>
        `<tr><th align="left" valign="top" style="padding:6px 16px 6px 0;color:#555;font-weight:normal;white-space:nowrap">${escape(k)}</th><td style="padding:6px 0;white-space:pre-wrap">${escape(v)}</td></tr>`,
    )
    .join("");
  return `<div style="font-family:Georgia,serif;font-size:15px;color:#1f1e22">
<p>New valuation request <strong>${escape(reference)}</strong> from the website.</p>
<table cellspacing="0" cellpadding="0">${tr}</table>
<p>Photographs: ${photoCount} attached.<br>Reply to this email to answer the sender directly.</p>
${answeredLink ? `<p style="margin-top:18px"><a href="${escape(answeredLink)}" style="display:inline-block;padding:9px 16px;background:#051327;color:#ffffff;text-decoration:none;font-family:Arial,sans-serif;font-size:13px">Mark as answered</a><br><span style="font-size:12px;color:#777">Once you have replied. If nobody marks it within 5 days, a reminder is sent to this inbox.</span></p>` : ""}
</div>`;
}

function safeFilename(name: string, i: number, type: string) {
  const ext = type === "image/png" ? "png" : type === "image/webp" ? "webp" : "jpg";
  const base = name.replace(/\.[^.]+$/, "").replace(/[^\w.-]+/g, "-").slice(0, 60) || "photo";
  return `${String(i + 1).padStart(2, "0")}-${base}.${ext}`;
}

/** A short reference the visitor can quote, e.g. "V-7K3Q9P". */
export function newReference(): string {
  const alphabet = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
  const bytes = crypto.getRandomValues(new Uint8Array(6));
  return `V-${Array.from(bytes, (b) => alphabet[b % alphabet.length]).join("")}`;
}

/* ------------------------------------------------ the reply to the sender */

/**
 * An automatic thank-you to the person who sent the request, signed like the
 * house's own emails. Never throws: their request has already gone through.
 */
export async function sendAcknowledgement(fields: ValuationFields, reference: string, siteOrigin: string) {
  const key = process.env.RESEND_API_KEY?.trim();
  if (!key || deliveryMode() !== "resend") return false;
  const first = fields.name.trim().split(/\s+/)[0] || fields.name.trim();
  const email = settings.generalEmail;
  const address = settings.addressLines.join(", ");
  const site = siteOrigin.replace(/^https?:\/\//, "");
  const text = [
    `Hello ${first},`,
    "",
    "Thank you for submitting your valuation request. We will aim to get back to you within the next 5 days.",
    "",
    `Should you have any questions in the meantime, please email ${email}.`,
    "",
    `Your reference: ${reference}`,
    "",
    "Sloane Street Auctions",
    "",
    "--",
    "Sloane Street Auctions",
    address,
    `${settings.mainPhone} · ${email}`,
    site,
  ].join("\n");
  const html = `<div style="font-family:Georgia,'Times New Roman',serif;color:#1f1e22;font-size:16px;line-height:1.6;max-width:560px">
<p>Hello ${escape(first)},</p>
<p>Thank you for submitting your valuation request. We will aim to get back to you within the next 5 days.</p>
<p>Should you have any questions in the meantime, please email <a href="mailto:${escape(email)}" style="color:#051327">${escape(email)}</a>.</p>
<p style="color:#5c5a5f;font-size:14px">Your reference: ${escape(reference)}</p>
<p>Sloane Street Auctions</p>
<table cellspacing="0" cellpadding="0" style="margin-top:26px;border-top:1px solid #e3ddd2;padding-top:18px"><tr>
<td style="padding:16px 18px 0 0;vertical-align:top"><img src="cid:ssa-logo" width="110" alt="Sloane Street Auctions" style="display:block;width:110px;height:auto"></td>
<td style="padding:16px 0 0 18px;vertical-align:top;border-left:1px solid #e3ddd2;font-size:13px;line-height:1.6;color:#5c5a5f">
<strong style="color:#051327;font-weight:normal;font-size:15px">Sloane Street Auctions</strong><br>${escape(address)}<br>${escape(settings.mainPhone)} · <a href="mailto:${escape(email)}" style="color:#5c5a5f">${escape(email)}</a><br><a href="${escape(siteOrigin)}" style="color:#5c5a5f">${escape(site)}</a></td>
</tr></table></div>`;
  try {
    const res = await fetch(process.env.RESEND_API_URL || "https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json", "Idempotency-Key": `${reference}-ack` },
      body: JSON.stringify({
        // From the house's own address (the domain is verified with the email service), so replies land in Outlook.
        from: `Sloane Street Auctions <${email}>`,
        to: [fields.email],
        // A copy to the house, so every thank-you is in Outlook too.
        bcc: [process.env.VALUATION_TO || settings.valuationInbox || email],
        reply_to: email,
        subject: `Thank you for your valuation request (${reference})`,
        text,
        html,
        // The logo travels inside the email, so it shows without "download external images".
        attachments: [{ filename: "sloane-street-auctions.png", content: EMAIL_LOGO_PNG_BASE64, content_id: "ssa-logo" }],
      }),
      signal: AbortSignal.timeout(15_000),
    });
    if (!res.ok) throw new Error(`status ${res.status}`);
    return true;
  } catch (error) {
    console.error(`Valuation ${reference}: thank-you email not sent:`, error instanceof Error ? error.message : error);
    return false;
  }
}
