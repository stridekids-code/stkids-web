"use client";

import { useActionState, useEffect, useState } from "react";
import { joinWaitlist, type WaitlistState } from "@/app/[lang]/actions";
import type { Dictionary, Locale } from "@/app/[lang]/dictionaries";

declare global {
  interface Window {
    fbq?: (...args: unknown[]) => void;
    dataLayer?: unknown[];
  }
}

const field =
  "w-full rounded-md border border-white/15 bg-white/5 px-4 py-3 text-base text-white placeholder:text-white/40 focus:border-[#FFD100] focus:outline-none";

export default function WaitlistForm({ t, lang }: { t: Dictionary["form"]; lang: Locale }) {
  const [state, action, pending] = useActionState<WaitlistState, FormData>(joinWaitlist, {
    status: "idle",
  });
  const [utm, setUtm] = useState({ source: "", campaign: "" });

  useEffect(() => {
    const p = new URLSearchParams(window.location.search);
    setUtm({ source: p.get("utm_source") ?? "", campaign: p.get("utm_campaign") ?? "" });
  }, []);

  useEffect(() => {
    if (state.status === "success") {
      window.fbq?.("track", "Lead");
      window.dataLayer?.push({ event: "waitlist_signup" });
    }
  }, [state.status]);

  if (state.status === "success") {
    return (
      <p role="status" className="rounded-md border border-[#FFD100] bg-[#FFD100]/10 p-6 text-lg text-white">
        {t.success}
      </p>
    );
  }

  return (
    <form action={action} className="grid gap-4">
      <input type="hidden" name="lang" value={lang} />
      <input type="hidden" name="utm_source" value={utm.source} />
      <input type="hidden" name="utm_campaign" value={utm.campaign} />
      <label className="grid gap-1.5 text-sm text-white/70">
        {t.parentName}
        <input name="parentName" required autoComplete="name" className={field} />
      </label>
      <label className="grid gap-1.5 text-sm text-white/70">
        {t.phone}
        <input name="contact" required autoComplete="tel" className={field} />
      </label>
      <div className="grid gap-4 sm:grid-cols-[1fr_2fr]">
        <label className="grid gap-1.5 text-sm text-white/70">
          {t.childAge}
          <input name="childAge" type="number" min={3} max={19} inputMode="numeric" className={field} />
        </label>
        <label className="grid gap-1.5 text-sm text-white/70">
          {t.sport}
          <input name="sport" placeholder={t.sportPlaceholder} className={field} />
        </label>
      </div>
      <label className="flex items-start gap-3 text-sm text-white/70">
        <input name="consent" type="checkbox" required className="mt-1 h-4 w-4 accent-[#FFD100]" />
        <span>{t.consent}</span>
      </label>
      {state.status === "error" && (
        <p role="alert" className="text-sm text-red-400">
          {t.error}
        </p>
      )}
      <button
        type="submit"
        disabled={pending}
        className="font-display mt-2 rounded-md bg-[#FFD100] px-6 py-4 text-lg uppercase text-black transition hover:brightness-95 disabled:opacity-60"
      >
        {pending ? t.sending : t.submit}
      </button>
    </form>
  );
}
