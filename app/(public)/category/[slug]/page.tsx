import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cacheLife, cacheTag } from "next/cache";
import { prisma } from "@/lib/prisma";
import type { Metadata } from "next";
import { SITE_NAME } from "@/lib/site";

async function getCategory(slug: string) {
  "use cache";
  cacheLife({ revalidate: 60 });
  cacheTag("articles");

  return prisma.categories.findUnique({
    where: { slug },
    include: {
      // sub-categories, e.g. Startups under Technology
      other_categories: { select: { id: true, name: true, slug: true } },
      articles: {
        where: { status: "published" },
        orderBy: { postdate: "desc" },
        take: 20,
        include: { authors: { select: { name: true } } },
      },
    },
  });
}

export async function generateStaticParams() {
  const rows = await prisma.categories.findMany({ select: { slug: true } });
  return rows.map((r) => ({ slug: r.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  "use cache";
  cacheLife({ revalidate: 300 });
  cacheTag("articles");

  const { slug } = await params;
  const category = await getCategory(slug);
  if (!category) return { title: "Category not found" };

  return {
    title: category.name,
    description: `Latest ${category.name} news from ${SITE_NAME}.`,
    alternates: { canonical: `/category/${category.slug}` },
  };
}

function excerpt(text: string, max = 150) {
  return text.length > max ? text.slice(0, max).trimEnd() + "…" : text;
}

async function CategoryContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const category = await getCategory(slug);

  if (!category) notFound();

  return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      <h1 className="text-3xl font-bold">{category.name}</h1>

      {category.other_categories.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-2 text-sm">
          {category.other_categories.map((c) => (
            <Link
              key={c.id}
              href={`/category/${c.slug}`}
              className="rounded-full border px-3 py-1 hover:bg-zinc-100 dark:hover:bg-zinc-800"
            >
              {c.name}
            </Link>
          ))}
        </div>
      )}

      {category.articles.length === 0 ? (
        <p className="py-16 text-center text-zinc-500">
          No articles in this category yet.
        </p>
      ) : (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {category.articles.map((a) => (
            <article
              key={a.id}
              className="rounded-xl border border-zinc-200 p-4 dark:border-zinc-800"
            >
              <h2 className="text-lg font-semibold leading-snug">
                <Link href={`/articles/${a.slug}`} className="hover:underline">
                  {a.headline}
                </Link>
              </h2>
              <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
                {excerpt(a.main)}
              </p>
              <p className="mt-3 text-xs text-zinc-500">
                {a.authors.name} ·{" "}
                {a.postdate.toLocaleDateString("en-US", {
                  year: "numeric",
                  month: "short",
                  day: "numeric",
                })}
              </p>
            </article>
          ))}
        </div>
      )}

      <Link
        href="/"
        className="mt-10 inline-block text-sm font-medium hover:underline"
      >
        ← Back to home
      </Link>
    </main>
  );
}

export default function CategoryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense
      fallback={<p className="p-10 text-center text-zinc-500">Loading...</p>}
    >
      <CategoryContent params={params} />
    </Suspense>
  );
}
