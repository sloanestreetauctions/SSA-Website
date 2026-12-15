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
    <div className="w-full max-w-[20rem] lg:w-[15.5rem]">
      <h2
        id={`${id}-t`}
        className="border-b border-ivory/15 pb-2 font-serif text-[1rem] text-ivory [font-variation-settings:'opsz'_18]"
      >
        {content.title || "Join our mailing list"}
      </h2>
      {state === "done" ? (
        <p role="status" className="mt-3 text-[0.8125rem] leading-snug text-ivory/80">
          {content.successText || "Thank you. Please check your inbox to confirm your subscription."}
        </p>
      ) : (
        <form onSubmit={submit} noValidate aria-labelledby={`${id}-t`} className="relative mt-3">
          <label htmlFor={`${id}-email`} className="sr-only">
            Email address
          </label>
          <div className="flex items-stretch border-b border-ivory/35 focus-within:border-gold-pale">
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
              className="h-10 w-full min-w-0 flex-1 border-0 bg-transparent px-0 text-[0.875rem] text-ivory placeholder:text-ivory/45 focus:outline-none"
            />
            <button
              type="submit"
              disabled={state === "sending"}
              className="inline-flex h-10 shrink-0 items-center gap-1.5 pl-3 text-[0.8125rem] text-ivory/80 transition-colors hover:text-ivory disabled:opacity-60"
            >
              {state === "sending" ? "Sending…" : content.buttonLabel || "Sign up"} <span aria-hidden="true">→</span>
            </button>
          </div>
          {/* Spam trap: hidden from people, filled in by bots. */}
          <div aria-hidden="true" className="absolute -left-[9999px]">
            <label>
              Website <input name="website" tabIndex={-1} autoComplete="off" />
            </label>
          </div>
          {message && (
            <p id={`${id}-msg`} role="alert" className="mt-2 text-[0.75rem] text-[#ffb4a8]">
              {message}
            </p>
          )}
          {consent && <p className="mt-2 text-[0.6875rem] leading-snug text-ivory/50">{consent}</p>}
          {preview && (
            <p className="mt-2 border-l-2 border-tan pl-2 text-[0.6875rem] leading-snug text-ivory/70">
              Preview only: not connected to Mailchimp yet.
            </p>
          )}
        </form>
      )}
    </div>
  );
}
