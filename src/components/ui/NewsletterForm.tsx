"use client";

import { useState, type FormEvent } from "react";

type Status = "idle" | "error" | "success" | "sending";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function NewsletterForm() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<Status>("idle");

  const [errorMessage, setErrorMessage] = useState("");
  const [website, setWebsite] = useState("");

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (status === "sending") return;
    const value = email.trim();

    if (!EMAIL_PATTERN.test(value)) {
      setErrorMessage("Please enter a valid email address.");
      setStatus("error");
      return;
    }

    setStatus("sending");
    try {
      const response = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind: "newsletter", email: value, website }),
      });
      const result = await response.json();
      if (!response.ok)
        throw new Error(
          result.error ?? "Could not subscribe. Please try again.",
        );
      setEmail("");
      setStatus("success");
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Could not subscribe. Please try again.",
      );
      setStatus("error");
    }
  };

  const message =
    status === "error"
      ? errorMessage
      : status === "success"
        ? "Thank you. You are on the list."
        : "Occasional updates from Outskyz. Subscribe to receive news by email.";

  const isError = status === "error";

  return (
    <form onSubmit={handleSubmit} noValidate className="w-full">
      <input
        hidden
        aria-hidden="true"
        tabIndex={-1}
        autoComplete="off"
        aria-label="Leave blank"
        value={website}
        onChange={(e) => setWebsite(e.target.value)}
      />
      <label
        htmlFor="footer-newsletter-email"
        className="text-gold mb-3 block text-xs font-semibold tracking-[0.3em] uppercase"
      >
        Newsletter
      </label>

      <div className="flex flex-col gap-3 sm:flex-row">
        <input
          id="footer-newsletter-email"
          name="email"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          value={email}
          onChange={(event) => {
            setEmail(event.target.value);
            if (status !== "idle") setStatus("idle");
          }}
          aria-invalid={isError}
          aria-describedby="footer-newsletter-status"
          className="border-gold/30 bg-void/60 text-ivory placeholder:text-ivory/35 focus:border-gold focus-visible:outline-gold min-h-12 flex-1 rounded-sm border px-4 py-3 text-sm transition-colors duration-300 outline-none focus-visible:outline-2 focus-visible:outline-offset-2"
        />
        <button
          type="submit"
          disabled={status === "sending"}
          className="bg-gold hover:bg-gold-bright focus-visible:outline-gold min-h-12 shrink-0 rounded-sm px-7 py-3 text-xs font-semibold tracking-widest text-black uppercase transition-all duration-300 hover:shadow-[0_0_30px_rgba(212,175,55,0.35)] focus-visible:outline-2 focus-visible:outline-offset-2"
        >
          {status === "sending" ? "Subscribing..." : "Subscribe"}
        </button>
      </div>

      <p
        id="footer-newsletter-status"
        aria-live="polite"
        className={`mt-3 text-xs leading-relaxed ${
          isError ? "text-red-300" : "text-muted"
        }`}
      >
        {message}
      </p>
    </form>
  );
}
