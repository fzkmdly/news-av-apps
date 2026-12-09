import { cacheLife, cacheTag } from "next/cache";
import { prisma } from "@/lib/prisma";
import { SITE_URL, SITE_NAME, SITE_DESCRIPTION } from "@/lib/site";

const esc = (s: string) =>
  s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");

async function getFeedArticles() {
  "use cache";
  cacheLife({ revalidate: 600 });
  cacheTag("articles");

  return prisma.articles.findMany({
    where: { status: "published" },
    orderBy: { postdate: "desc" },
    take: 20,
    include: {
      authors: { select: { name: true } },
      categories: { select: { name: true } },
    },
  });
}

export async function GET() {
  const articles = await getFeedArticles();

  const items = articles
    .map((a) => {
      const url = `${SITE_URL}/articles/${a.slug}`;
      const summary = a.main.replace(/\s+/g, " ").slice(0, 280);
      return `
    <item>
      <title>${esc(a.headline)}</title>
      <link>${url}</link>
      <guid isPermaLink="true">${url}</guid>
      <pubDate>${a.postdate.toUTCString()}</pubDate>
      <dc:creator>${esc(a.authors.name)}</dc:creator>
      <category>${esc(a.categories.name)}</category>
      <description>${esc(summary)}</description>
    </item>`;
    })
    .join("");

  const lastBuild = articles[0]
    ? `<lastBuildDate>${articles[0].postdate.toUTCString()}</lastBuildDate>`
    : "";

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:dc="http://purl.org/dc/elements/1.1/">
  <channel>
    <title>${esc(SITE_NAME)}</title>
    <link>${SITE_URL}</link>
    <description>${esc(SITE_DESCRIPTION)}</description>
    <language>en</language>
    ${lastBuild}
    <atom:link href="${SITE_URL}/feed.xml" rel="self" type="application/rss+xml" />${items}
  </channel>
</rss>`;

  return new Response(xml, {
    headers: { "Content-Type": "application/rss+xml; charset=utf-8" },
  });
}
