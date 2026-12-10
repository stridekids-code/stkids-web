import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { Archivo, Kanit, IBM_Plex_Sans_Thai } from "next/font/google";
import { getDictionary, hasLocale, locales, SITE_URL } from "./dictionaries";
import "../globals.css";

const archivo = Archivo({
  weight: ["900"],
  style: ["italic"],
  subsets: ["latin"],
  variable: "--font-archivo",
});
const kanit = Kanit({
  weight: ["700"],
  style: ["italic"],
  subsets: ["thai", "latin"],
  variable: "--font-kanit",
});
const plex = IBM_Plex_Sans_Thai({
  weight: ["400", "600"],
  subsets: ["thai", "latin"],
  variable: "--font-plex",
});

export const generateStaticParams = () => locales.map((lang) => ({ lang }));

export const viewport: Viewport = { themeColor: "#0E0E0E" };

export async function generateMetadata({ params }: LayoutProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const t = getDictionary(lang);
  return {
    metadataBase: new URL(SITE_URL),
    title: t.meta.title,
    description: t.meta.description,
    alternates: {
      canonical: `/${lang}`,
      languages: { th: "/th", en: "/en", "x-default": "/th" },
    },
    openGraph: {
      type: "website",
      siteName: "Stride Kids Performance Studio",
      title: t.meta.title,
      description: t.meta.description,
      locale: lang === "th" ? "th_TH" : "en_US",
      url: `/${lang}`,
    },
    twitter: { card: "summary_large_image" },
  };
}

export default async function RootLayout({ children, params }: LayoutProps<"/[lang]">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  return (
    <html lang={lang} className={`${archivo.variable} ${kanit.variable} ${plex.variable} antialiased`}>
      <body className="min-h-dvh bg-[#0E0E0E] text-white">{children}</body>
    </html>
  );
}
