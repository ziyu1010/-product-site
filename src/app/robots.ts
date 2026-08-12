import type { MetadataRoute } from "next";
import { siteConfig } from "@/lib/utils/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/admin", "/favorites", "/inquiry"],
    },
    sitemap: `${siteConfig.url}/sitemap.xml`,
  };
}
