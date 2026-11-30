import type { MetadataRoute } from "next";
import { getSitemapData } from "@/lib/queries";
import { CATEGORIES, LGAS } from "@/lib/constants";
import { SITE_URL } from "@/lib/site";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { jobs, tips, companies } = await getSitemapData();
  const page = (path: string, priority = 0.5, lastModified?: string | null): MetadataRoute.Sitemap[number] => ({
    url: `${SITE_URL}${path}`,
    priority,
    ...(lastModified ? { lastModified } : {}),
  });
  return [
    page("/", 1),
    page("/jobs", 0.9),
    page("/jobs/lga", 0.7),
    page("/jobs/government", 0.7),
    ...LGAS.map((l) => page(`/jobs/lga/${l.slug}`, 0.7)),
    ...CATEGORIES.map((c) => page(`/jobs/category/${c.slug}`, 0.7)),
    ...jobs.map((j) => page(`/jobs/${j.slug}`, 0.8, j.updated_at)),
    ...companies.map((c) => page(`/companies/${c.slug}`, 0.5, c.created_at)),
    page("/tips", 0.6),
    ...tips.map((t) => page(`/tips/${t.slug}`, 0.5, t.published_at)),
    page("/pricing", 0.5),
    page("/about", 0.3),
    page("/help", 0.3),
    page("/privacy", 0.2),
    page("/terms", 0.2),
    page("/disclaimer", 0.2),
  ];
}
