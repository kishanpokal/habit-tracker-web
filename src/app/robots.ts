import type { MetadataRoute } from "next";
import { SITE_META } from "@/content/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/login", "/register"],
        disallow: [
          "/api/",
          "/dashboard",
          "/habits",
          "/focus",
          "/journal",
          "/analytics",
          "/goals",
          "/badges",
          "/manifest",
          "/profile",
          "/settings",
        ],
      },
    ],
    sitemap: `${SITE_META.url}/sitemap.xml`,
    host: SITE_META.url,
  };
}
