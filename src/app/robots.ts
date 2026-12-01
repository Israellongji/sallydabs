import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://sallydabs.com";
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/about", "/order", "/news", "/gallery"],
        disallow: ["/admin", "/api/"],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
