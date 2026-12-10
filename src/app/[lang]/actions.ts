"use server";

export type WaitlistState = { status: "idle" | "success" | "error" };

const clean = (v: FormDataEntryValue | null, max = 120) =>
  String(v ?? "").trim().slice(0, max);

export async function joinWaitlist(
  _prev: WaitlistState,
  formData: FormData,
): Promise<WaitlistState> {
  const lead = {
    parentName: clean(formData.get("parentName")),
    contact: clean(formData.get("contact")),
    childAge: clean(formData.get("childAge"), 4),
    sport: clean(formData.get("sport")),
    lang: clean(formData.get("lang"), 2),
    consent: formData.get("consent") === "on",
    // Ad attribution passed through from the landing URL
    utmSource: clean(formData.get("utm_source")),
    utmCampaign: clean(formData.get("utm_campaign")),
    createdAt: new Date().toISOString(),
  };

  if (!lead.parentName || !lead.contact || !lead.consent) {
    return { status: "error" };
  }

  const webhook = process.env.WAITLIST_WEBHOOK_URL;
  if (!webhook) {
    // No lead store configured yet (preview). Keep the lead in the server log.
    console.log("[waitlist] lead (no webhook configured)", JSON.stringify(lead));
    return { status: "success" };
  }

  try {
    const res = await fetch(webhook, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(lead),
    });
    return { status: res.ok ? "success" : "error" };
  } catch {
    return { status: "error" };
  }
}
