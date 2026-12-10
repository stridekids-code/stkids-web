import type { MetadataRoute } from "next";
import { SITE_URL } from "./[lang]/dictionaries";

export default function sitemap(): MetadataRoute.Sitemap {
  const languages = { th: `${SITE_URL}/th`, en: `${SITE_URL}/en` };
  return ["th", "en"].map((lang) => ({
    url: `${SITE_URL}/${lang}`,
    changeFrequency: "weekly",
    priority: 1,
    alternates: { languages },
  }));
}
