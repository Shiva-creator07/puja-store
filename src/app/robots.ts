import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/admin", "/cart", "/checkout", "/order/"],
      },
    ],
    sitemap: `${(process.env.SITE_URL ?? "http://localhost:3000").replace(/\/+$/, "")}/sitemap.xml`,
  };
}