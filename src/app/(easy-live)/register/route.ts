import { toEasyLive } from "@/lib/easy-live-redirect";

/** /register on the previous website → Easy Live create account (same address on the auction site). */
export function GET(request: Request) {
  return toEasyLive(request, "/how-to-buy#register");
}
