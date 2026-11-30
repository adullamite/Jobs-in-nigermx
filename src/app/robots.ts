import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/dashboard", "/employer", "/admin", "/account", "/onboarding", "/auth", "/api", "/*/apply", "/*/report"],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
