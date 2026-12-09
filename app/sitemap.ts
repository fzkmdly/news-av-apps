import type { MetadataRoute } from "next";
import { cacheLife, cacheTag } from "next/cache";
import { prisma } from "@/lib/prisma";
import { SITE_URL } from "@/lib/site";

async function getUrls() {
  "use cache";
  cacheLife({ revalidate: 3600 });
  cacheTag("articles", "categories");

  const [articles, categories] = await Promise.all([
    prisma.articles.findMany({
      where: { status: "published" },
      orderBy: { postdate: "desc" },
      take: 5000,
      select: { slug: true, postdate: true },
    }),
    prisma.categories.findMany({ select: { slug: true } }),
  ]);
  return { articles, categories };
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { articles, categories } = await getUrls();

  return [
    { url: SITE_URL, changeFrequency: "hourly", priority: 1 },
    ...categories.map((c) => ({
      url: `${SITE_URL}/category/${c.slug}`,
      changeFrequency: "daily" as const,
      priority: 0.6,
    })),
    ...articles.map((a) => ({
      url: `${SITE_URL}/articles/${a.slug}`,
      lastModified: a.postdate,
      priority: 0.8,
    })),
  ];
}
