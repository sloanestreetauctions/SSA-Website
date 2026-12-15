import { connection } from "next/server";
import { linkOrigin } from "@/lib/booking/links";
import { dueReminders, noteReminded, sendReminder } from "@/lib/valuation/follow-up";

/**
 * GET /api/valuation/reminders — run each morning by Vercel's schedule
 * (vercel.json). Emails the valuation inbox a list of requests that haven't
 * been marked as answered after 5 days. Only Vercel's scheduler can run it
 * (it sends the CRON_SECRET setting).
 */
export async function GET(request: Request) {
  await connection();
  const secret = process.env.CRON_SECRET?.trim();
  if (!secret) return Response.json({ ok: false }, { status: 503 });
  if (request.headers.get("authorization") !== `Bearer ${secret}`) return Response.json({ ok: false }, { status: 401 });
  try {
    const due = await dueReminders();
    if (!due.length) return Response.json({ ok: true, sent: false, waiting: 0 });
    await sendReminder(due, linkOrigin(request));
    await noteReminded(due.map((r) => r.ref));
    console.log(`Valuation reminder sent for ${due.map((r) => r.ref).join(", ")}.`);
    return Response.json({ ok: true, sent: true, waiting: due.length });
  } catch (error) {
    console.error("Valuation reminder not sent:", error instanceof Error ? error.message : error);
    return Response.json({ ok: false }, { status: 502 });
  }
}
