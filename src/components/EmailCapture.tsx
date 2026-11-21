"use client";

import { useState, type CSSProperties, type FormEvent } from "react";
import { site } from "@/content/site";

const { hero } = site;

type DelayStyle = CSSProperties & { "--delay": string; "--d": string };

type Status = "idle" | "submitting" | "success" | "error";

// `className` picks the entrance: "hero-cta fade-rise" plays with the hero
// on load, "hero-cta reveal" plays when its section scrolls into view.
// `page` is sent along with the email so signups can be traced to a page.
export default function EmailCapture({
  delay,
  label = hero.sub,
  page,
  className = "hero-cta fade-rise",
}: {
  delay: number;
  label?: string;
  page?: string;
  className?: string;
}) {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<Status>("idle");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "submitting") return;

    setStatus("submitting");
    try {
      const res = await fetch("/api/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(page ? { email, page } : { email }),
      });
      if (!res.ok) throw new Error("Request failed");
      setStatus("success");
    } catch {
      setStatus("error");
    }
  }

  const style = { "--delay": `${delay}s`, "--d": `${delay}s` } as DelayStyle;

  return (
    <div className={className} style={style}>
      <p className="hero-cta-label">
        {label}
      </p>

      {status === "success" ? (
        <p className="hero-cta-success" role="status">
          {hero.success}
        </p>
      ) : (
        <form className="hero-cta-row" onSubmit={handleSubmit}>
          <input
            className="hero-cta-input"
            type="email"
            required
            aria-label="Email address"
            placeholder={hero.placeholder}
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            disabled={status === "submitting"}
          />
          <button
            className="hero-cta-btn"
            type="submit"
            disabled={status === "submitting"}
            aria-label={hero.button}
          >
            {status === "submitting" ? "…" : hero.button}
          </button>
        </form>
      )}

      {status === "error" && (
        <p className="hero-cta-error" role="alert">
          {hero.error}
        </p>
      )}
    </div>
  );
}
