import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cacheLife, cacheTag } from "next/cache";
import { prisma } from "@/lib/prisma";
import Image from "next/image";
import type { Metadata } from "next";

async function getArticle(slug: string) {
  "use cache";
  cacheLife({ revalidate: 60 });
  cacheTag("articles");

  return prisma.articles.findFirst({
    where: { slug, status: "published" },
    include: { authors: true, categories: true },
  });
}

export async function generateStaticParams() {
  const rows = await prisma.articles.findMany({
    where: { status: "published" },
    orderBy: { postdate: "desc" },
    take: 50,
    select: { slug: true },
  });
  return rows.map((r) => ({ slug: r.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  "use cache";
  cacheLife({ revalidate: 60 });
  cacheTag("articles");

  const { slug } = await params;
  const article = await getArticle(slug);
  if (!article) return { title: "Article not found" };

  const description = article.main.replace(/\s+/g, " ").slice(0, 160).trimEnd();
  const images = article.cover_image
    ? [{ url: article.cover_image }]
    : undefined;

  return {
    title: article.headline,
    description,
    alternates: { canonical: `/articles/${article.slug}` },
    openGraph: {
      type: "article",
      title: article.headline,
      description,
      url: `/articles/${article.slug}`,
      publishedTime: article.postdate.toISOString(),
      authors: [article.authors.name],
      section: article.categories.name,
      images,
    },
    twitter: {
      card: images ? "summary_large_image" : "summary",
      title: article.headline,
      description,
      images: article.cover_image ? [article.cover_image] : undefined,
    },
  };
}

async function ArticleContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const article = await getArticle(slug);

  if (!article) notFound();

  return (
    <article className="mx-auto max-w-2xl px-4 py-10">
      {article.cover_image && (
        <div className="relative mb-3 aspect-video overflow-hidden rounded-lg">
          <Image
            src={article.cover_image}
            alt=""
            fill
            sizes="(min-width: 1024px) 320px, 100vw"
            className="object-cover"
          />
        </div>
      )}
      <p className="text-xs font-semibold uppercase tracking-wide text-blue-600">
        {article.categories.name}
      </p>
      <h1 className="mt-2 text-3xl font-bold leading-tight sm:text-4xl">
        {article.headline}
      </h1>
      <p className="mt-3 text-sm text-zinc-500">
        By {article.authors.name} ·{" "}
        {article.postdate.toLocaleDateString("en-US", {
          year: "numeric",
          month: "long",
          day: "numeric",
        })}
      </p>
      <div className="mt-8 whitespace-pre-line text-lg leading-8">
        {article.main}
      </div>
      <Link
        href="/"
        className="mt-10 inline-block text-sm font-medium hover:underline"
      >
        ← Back to home
      </Link>
    </article>
  );
}

export default function ArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense
      fallback={<p className="p-10 text-center text-zinc-500">Loading...</p>}
    >
      <ArticleContent params={params} />
    </Suspense>
  );
}
