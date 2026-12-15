import { connection } from "next/server";
import { isOpen, markAnswered, verifyAnswered } from "@/lib/valuation/follow-up";

/**
 * /api/valuation/answered?ref=V-…&t=… — the "Mark as answered" link in a
 * valuation email. Opening the link only shows a confirm button (email
 * security scanners open links on their own, and must not mark anything);
 * pressing it marks the request answered, which stops its reminders.
 */
const page = (title: string, body: string) =>
  new Response(
    `<!doctype html><html lang="en-GB"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${title} · Sloane Street Auctions</title></head>
<body style="margin:0;background:#f5f1ea;font-family:Georgia,serif;color:#051327"><div style="max-width:30rem;margin:12vh auto;padding:0 24px;text-align:center">
<p style="font-family:Arial,sans-serif;font-size:11px;letter-spacing:.22em;text-transform:uppercase;color:#665834">Sloane Street Auctions</p>
<h1 style="font-weight:400;font-size:30px;margin:12px 0 16px">${title}</h1>${body}</div></body></html>`,
    { headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" } },
  );

const clean = (ref: string) => (/^V-[A-Z0-9]{6}$/.test(ref) ? ref : "");

export async function GET(request: Request) {
  await connection();
  const url = new URL(request.url);
  const ref = clean(url.searchParams.get("ref") ?? "");
  const t = url.searchParams.get("t") ?? "";
  if (!ref || !verifyAnswered(ref, t)) return page("Link not recognised", "<p>This link isn’t valid. Please use the one in the valuation email.</p>");
  let open = true;
  try {
    open = await isOpen(ref);
  } catch {}
  if (!open) return page("Already answered", `<p>${ref} is marked as answered. No reminders will be sent for it.</p>`);
  return page(
    `Mark ${ref} as answered?`,
    `<p>Once marked, no reminder will be sent for this request.</p>
<form method="post"><input type="hidden" name="ref" value="${ref}"><input type="hidden" name="t" value="${t.replace(/[^\w-]/g, "")}">
<button style="margin-top:12px;padding:12px 26px;border:0;background:#051327;color:#fff;font:15px Georgia,serif;cursor:pointer">Mark as answered</button></form>`,
  );
}

export async function POST(request: Request) {
  await connection();
  const form = await request.formData().catch(() => null);
  const ref = clean(String(form?.get("ref") ?? ""));
  const t = String(form?.get("t") ?? "");
  if (!ref || !verifyAnswered(ref, t)) return page("Link not recognised", "<p>This link isn’t valid. Please use the one in the valuation email.</p>");
  try {
    await markAnswered(ref);
  } catch {
    return page("Please try again", "<p>We couldn’t save that just now. Please try the link again in a minute.</p>");
  }
  return page("Marked as answered", `<p>Thank you. No reminders will be sent for ${ref}.</p>`);
}
