import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { cacheLife, cacheTag } from "next/cache";
import CardArticle from "../components/CardArticle";
import Form from "next/form";
import { Suspense } from "react";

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

async function LatestArticles() {
  "use cache";
  cacheLife({ revalidate: 60 });
  cacheTag("articles");

  const article = await prisma.articles.findMany({
    where: { status: "published" },
    orderBy: { postdate: "desc" },
    take: 10,
    include: { authors: true, categories: true },
  });
  const [featured, ...others] = article;

  return !featured ? (
    <p className="py-20 text-center text-zinc-500">
      No articles published yet.
    </p>
  ) : (
    <>
      {/* Featured article */}
      <article className="border-b border-zinc-200 pb-8 dark:border-zinc-800">
        <p className="text-xs font-semibold uppercase tracking-wide text-blue-600">
          {featured.categories.name}
        </p>
        <h1 className="mt-2 text-3xl font-bold leading-tight sm:text-4xl">
          <Link href={`/articles/${featured.slug}`} className="hover:underline">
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

      {/* Latest articles */}
      {others.length > 0 && (
        <section className="mt-8">
          <h2 className="mb-4 text-lg font-semibold">Latest</h2>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {others.map((a) => (
              <CardArticle key={a.id} a={a} />
            ))}
          </div>
        </section>
      )}
    </>
  );
}

async function SearchResults({ query }: { query: string }) {
  const articles = await prisma.articles.findMany({
    where: {
      status: "published",
      OR: [
        { headline: { contains: query, mode: "insensitive" } },
        { main: { contains: query, mode: "insensitive" } },
      ],
    },
    orderBy: { postdate: "desc" },
    take: 20,
    include: { authors: true, categories: true },
  });

  return (
    <>
      <div className="mb-6 flex items-baseline justify-between">
        <h1 className="text-2xl font-bold">Results for “{query}”</h1>
        <Link href="/" className="text-sm hover:underline">
          Clear search
        </Link>
      </div>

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
    </>
  );
}

async function HomeContent({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;
  const query = q?.trim().slice(0, 100);

  return query ? <SearchResults query={query} /> : <LatestArticles />;
}

export default function Home({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      <Suspense fallback={<LatestArticles />}>
        <HomeContent searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
