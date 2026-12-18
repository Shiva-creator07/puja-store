import type { MetadataRoute } from "next";
import { prisma } from "@/lib/prisma";

const base = (process.env.SITE_URL ?? "http://localhost:3000").replace(/\/+$/, "");

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [categories, products] = await Promise.all([
    prisma.category.findMany({ select: { slug: true } }),
    prisma.product.findMany({
      where: { isActive: true },
      select: { slug: true, updatedAt: true },
    }),
  ]);

  return [
    { url: `${base}/` },
    { url: `${base}/shop` },
    ...categories.map((c) => ({ url: `${base}/category/${c.slug}` })),
    ...products.map((p) => ({
      url: `${base}/product/${p.slug}`,
      lastModified: p.updatedAt,
    })),
  ];
}