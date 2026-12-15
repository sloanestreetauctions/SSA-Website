"use client";

import { useId, useRef, useState, type FormEvent, type ReactNode } from "react";

/** The mailing-list sign-up across the top of the footer (same Mailchimp sign-up as the corner panel). */
export function FooterSignup({
  content,
  consent,
  preview = false,
}: {
  content: { title?: string | null; text?: string | null; buttonLabel?: string | null; successText?: string | null };
  consent?: ReactNode;
  preview?: boolean;
}) {
  const id = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [message, setMessage] = useState("");

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setState("sending");
    setMessage("");
    try {
      const res = await fetch("/api/mailing-list", { method: "POST", body: form });
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; message?: string };
      if (res.ok && data.ok) {
        setState("done");
        try {
          localStorage.setItem("ssa-mailing-joined", "1");
        } catch {}
      } else {
        setState("error");
        setMessage(data.message ?? "Sorry, something went wrong. Please try again.");
        inputRef.current?.focus();
      }
    } catch {
      setState("error");
      setMessage("Sorry, we couldn’t reach the server. Please check your connection and try again.");
    }
  }

  return (
    <div className="border-b border-ivory/10">
      <div className="shell grid gap-6 py-10 md:py-12 lg:grid-cols-12 lg:items-center lg:gap-10">
        <div className="lg:col-span-5">
          <h2 id={`${id}-t`} className="font-serif text-[1.625rem] leading-tight text-ivory [font-variation-settings:'opsz'_36] md:text-[1.875rem]">
            {content.title || "Join our mailing list"}
          </h2>
          {content.text && (
            <p className="mt-2 font-serif text-[1.0625rem] leading-snug text-ivory/75 [font-variation-settings:'opsz'_18]">{content.text}</p>
          )}
        </div>
        <div className="lg:col-span-6 lg:col-start-7">
          {state === "done" ? (
            <p role="status" className="font-serif text-[1.125rem] leading-snug text-ivory [font-variation-settings:'opsz'_18]">
              {content.successText || "Thank you. Please check your inbox to confirm your subscription."}
            </p>
          ) : (
            <form onSubmit={submit} noValidate aria-labelledby={`${id}-t`} className="relative">
              <label htmlFor={`${id}-email`} className="sr-only">
                Email address
              </label>
              <div className="flex gap-3">
                <input
                  ref={inputRef}
                  id={`${id}-email`}
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  aria-invalid={state === "error" || undefined}
                  aria-describedby={message ? `${id}-msg` : undefined}
                  placeholder="Your email address"
                  className="h-12 w-full min-w-0 flex-1 border-0 border-b border-ivory/40 bg-transparent px-0 font-serif text-[1.125rem] text-ivory placeholder:text-ivory/45 focus:border-gold-pale focus:outline-none [font-variation-settings:'opsz'_18]"
                />
                <button
                  type="submit"
                  disabled={state === "sending"}
                  className="h-12 shrink-0 border border-ivory/40 px-7 font-serif text-[1.0625rem] text-ivory transition-colors hover:bg-ivory hover:text-navy disabled:opacity-60"
                >
                  {state === "sending" ? "Sending…" : content.buttonLabel || "Sign up"}
                </button>
              </div>
              {/* Spam trap: hidden from people, filled in by bots. */}
              <div aria-hidden="true" className="absolute -left-[9999px]">
                <label>
                  Website <input name="website" tabIndex={-1} autoComplete="off" />
                </label>
              </div>
              {message && (
                <p id={`${id}-msg`} role="alert" className="mt-2 font-sans text-[0.875rem] text-[#ffb4a8]">
                  {message}
                </p>
              )}
              {consent && <p className="mt-3 font-sans text-[0.75rem] leading-snug text-ivory/55">{consent}</p>}
              {preview && (
                <p className="mt-2.5 border-l-2 border-tan pl-2.5 font-sans text-[0.75rem] leading-snug text-ivory/70">
                  Preview only: not connected to Mailchimp yet, so nothing is sent.
                </p>
              )}
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
