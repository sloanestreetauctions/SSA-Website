import { toEasyLive } from "@/lib/easy-live-redirect";

/** /forgotten-password on the previous website (an Easy Live page) → the same page on the Easy Live auction site. */
export function GET(request: Request) {
  return toEasyLive(request, "/how-to-buy#register");
}
