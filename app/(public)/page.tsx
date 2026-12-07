import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { cacheLife, cacheTag } from "next/cache";
import CardArticle from "../components/CardArticle";
import Form from "next/form";
import { Suspense } from "react";
import { PAGE_SIZE, parsePage } from "@/lib/pagination";
import { notFound } from "next/navigation";
import Pagination from "../components/Pagination";

function excerpt(text: string, max = 150) {
  return text.length > max ? text.slice(0, max).trimEnd() + "…" : text;
}

function formatDate(date: Date) {
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

async function getLatest(page: number) {
  "use cache";
  cacheLife({ revalidate: 60 });
  cacheTag("articles");

  const where = { status: "published" };

  const [articles, total] = await Promise.all([
    prisma.articles.findMany({
      where,
      orderBy: [{ postdate: "desc" }, { id: "desc" }],
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
      include: { authors: true, categories: true },
    }),
    prisma.articles.count({ where }),
  ]);

  return { articles, totalPages: Math.ceil(total / PAGE_SIZE) };
}

async function LatestArticles({ page = 1 }: { page?: number }) {
  const { articles, totalPages } = await getLatest(page);

  if (page > 1 && page > totalPages) notFound();
  if (articles.length === 0) {
    return (
      <p className="py-20 text-center text-zinc-500">
        No articles published yet.
      </p>
    );
  }

  const featured = page === 1 ? articles[0] : undefined;
  const grid = page === 1 ? articles.slice(1) : articles;

  return (
    <>
      {featured && (
        <article className="border-b border-zinc-200 pb-8 dark:border-zinc-800">
          <p className="text-xs font-semibold uppercase tracking-wide text-blue-600">
            {featured.categories.name}
          </p>
          <h1 className="mt-2 text-3xl font-bold leading-tight sm:text-4xl">
            <Link
              href={`/articles/${featured.slug}`}
              className="hover:underline"
            >
              {featured.headline}
            </Link>
          </h1>
          <p className="mt-3 max-w-2xl text-lg text-zinc-600 dark:text-zinc-400">
            {excerpt(featured.main, 220)}
          </p>
          <p className="mt-3 text-sm text-zinc-500">
            By {featured.authors.name} · {formatDate(featured.postdate)}
          </p>
        </article>
      )}

      {grid.length > 0 && (
        <section className={featured ? "mt-8" : ""}>
          <h2 className="mb-4 text-lg font-semibold">Latest</h2>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {grid.map((a) => (
              <CardArticle key={a.id} a={a} />
            ))}
          </div>
        </section>
      )}

      <Pagination page={page} totalPages={totalPages} />
    </>
  );
}

async function SearchResults({ query, page }: { query: string; page: number }) {
  const where = {
    status: "published",
    OR: [
      { headline: { contains: query, mode: "insensitive" as const } },
      { main: { contains: query, mode: "insensitive" as const } },
    ],
  };

  const [articles, total] = await Promise.all([
    prisma.articles.findMany({
      where,
      orderBy: [{ postdate: "desc" }, { id: "desc" }],
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
      include: { authors: true, categories: true },
    }),
    prisma.articles.count({ where }),
  ]);
  const totalPages = Math.ceil(total / PAGE_SIZE);

  return (
    <>
      <div className="mb-6 flex items-baseline justify-between">
        <h1 className="text-2xl font-bold">Results for “{query}”</h1>
        <Link href="/" className="text-sm hover:underline">
          Clear search
        </Link>
      </div>
      <p className="mb-4 text-sm text-zinc-500">{total} found</p>

      {articles.length === 0 ? (
        <p className="py-16 text-center text-zinc-500">
          No articles match your search.
        </p>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {articles.map((a) => (
            <CardArticle key={a.id} a={a} />
          ))}
        </div>
      )}

      <Pagination page={page} totalPages={totalPages} q={query} />
    </>
  );
}

async function HomeContent({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; page?: string }>;
}) {
  const { q, page: rawPage } = await searchParams;
  const query = q?.trim().slice(0, 100);
  const page = parsePage(rawPage);

  return query ? (
    <SearchResults query={query} page={page} />
  ) : (
    <LatestArticles page={page} />
  );
}

export default function Home({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; page?: string }>;
}) {
  return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      <Suspense fallback={<LatestArticles page={1}/>}>
        <HomeContent searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
