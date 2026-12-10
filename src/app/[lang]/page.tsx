import Image from "next/image";
import Link from "next/link";
import WaitlistForm from "@/components/WaitlistForm";
import { getDictionary, hasLocale, SITE_URL } from "./dictionaries";
import { notFound } from "next/navigation";

export default async function Page({ params }: PageProps<"/[lang]">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = getDictionary(lang);

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "SportsActivityLocation",
        "@id": `${SITE_URL}/#studio`,
        name: "Stride Kids Performance Studio",
        slogan: "BUILT TO PERFORM",
        description: t.meta.description,
        url: `${SITE_URL}/${lang}`,
        logo: `${SITE_URL}/brand/logo-white.png`,
        image: `${SITE_URL}/${lang}/opengraph-image`,
        address: {
          "@type": "PostalAddress",
          addressLocality: "Bangkok",
          addressRegion: "Bangkok",
          addressCountry: "TH",
          streetAddress: "Town in Town",
        },
        audience: { "@type": "PeopleAudience", audienceType: "Children and teen athletes" },
      },
      {
        "@type": "FAQPage",
        inLanguage: lang,
        mainEntity: t.faq.items.map((f) => ({
          "@type": "Question",
          name: f.q,
          acceptedAnswer: { "@type": "Answer", text: f.a },
        })),
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />

      <header className="mx-auto flex max-w-6xl items-center justify-between px-4 py-5 sm:px-6">
        <Image
          src="/brand/logo-white.png"
          alt="Stride Kids Performance Studio"
          width={157}
          height={57}
          priority
        />
        <Link
          href={t.nav.switchHref}
          hrefLang={t.nav.switchHref.slice(1)}
          className="rounded border border-white/25 px-3 py-1 text-sm font-semibold tracking-wide hover:border-[#FFD100]"
        >
          {t.nav.switchLabel}
        </Link>
      </header>

      <main>
        {/* Hero */}
        <section className="relative overflow-hidden">
          <div
            aria-hidden
            className="pointer-events-none absolute -right-24 top-10 hidden sm:block h-[140%] w-40 rotate-[20deg] bg-[#FFD100] opacity-90 sm:w-56"
          />
          <div className="relative mx-auto max-w-6xl px-4 pb-20 pt-12 sm:px-6 sm:pt-20">
            <p className="mb-6 inline-block rounded-full border border-[#FFD100]/60 px-4 py-1 text-sm font-semibold text-[#FFD100]">
              {t.hero.badge}
            </p>
            <h1 className="font-display max-w-3xl text-6xl uppercase sm:text-8xl lg:text-9xl">
              {t.hero.title}
            </h1>
            <p className="font-display-th mt-5 max-w-2xl text-2xl text-[#FFD100] sm:text-3xl">
              {t.hero.subtitle}
            </p>
            <p className="mt-6 max-w-xl text-white/75">{t.hero.body}</p>
            <div className="mt-10 flex flex-wrap items-center gap-6">
              <a
                href="#founding"
                className="font-display rounded-md bg-[#FFD100] px-7 py-4 text-lg uppercase text-black hover:brightness-95"
              >
                {t.hero.cta}
              </a>
              <dl className="flex gap-8">
                {t.hero.dates.map((d) => (
                  <div key={d.label}>
                    <dt className="text-xs uppercase tracking-widest text-white/50">{d.label}</dt>
                    <dd className="font-display text-2xl">{d.value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
          <div aria-hidden className="tape h-3 w-full" />
        </section>

        {/* Pillars */}
        <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
          <h2 className="font-display-th max-w-2xl text-3xl sm:text-4xl">{t.pillars.heading}</h2>
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {t.pillars.items.map((p) => (
              <article
                key={p.no}
                className="rounded-lg border border-white/10 bg-[#2B2B2D]/60 p-6 transition hover:border-[#FFD100]/70"
              >
                <p className="font-display text-4xl text-[#FFD100]">{p.no}</p>
                <h3 className="font-display mt-4 text-2xl uppercase">{p.title}</h3>
                <p className="mt-3 text-white/70">{p.body}</p>
              </article>
            ))}
          </div>
        </section>

        {/* Founding member */}
        <section id="founding" className="scroll-mt-6 bg-[#2B2B2D]/40">
          <div className="mx-auto grid max-w-6xl gap-10 px-4 py-20 sm:px-6 md:grid-cols-2">
            <div>
              <h2 className="font-display-th text-3xl sm:text-4xl">{t.form.heading}</h2>
              <p className="mt-4 max-w-md text-white/75">{t.form.body}</p>
            </div>
            <WaitlistForm t={t.form} lang={lang} />
          </div>
        </section>

        {/* FAQ */}
        <section className="mx-auto max-w-3xl px-4 py-20 sm:px-6">
          <h2 className="font-display-th text-3xl sm:text-4xl">{t.faq.heading}</h2>
          <div className="mt-8 divide-y divide-white/10 border-y border-white/10">
            {t.faq.items.map((f) => (
              <details key={f.q} className="group py-5">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-lg font-semibold">
                  <h3>{f.q}</h3>
                  <span aria-hidden className="text-2xl text-[#FFD100] transition group-open:rotate-45">
                    +
                  </span>
                </summary>
                <p className="mt-3 text-white/70">{f.a}</p>
              </details>
            ))}
          </div>
        </section>
      </main>

      <footer className="border-t border-white/10">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 pb-24 pt-8 md:pb-8 text-sm text-white/50 sm:flex-row sm:justify-between sm:px-6">
          <p>{t.footer.rights}</p>
          <p>{t.footer.location}</p>
        </div>
      </footer>

      {/* Sticky mobile CTA */}
      <a
        href="#founding"
        className="font-display fixed inset-x-4 bottom-4 z-50 rounded-md bg-[#FFD100] py-4 text-center text-lg uppercase text-black shadow-lg md:hidden"
      >
        {t.hero.cta}
      </a>
    </>
  );
}
