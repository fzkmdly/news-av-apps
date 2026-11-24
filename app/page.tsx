// app/page.tsx
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { cacheLife, cacheTag } from "next/cache";
import AuthProvider from "./components/AuthProvider";
import AuthButton from "./components/AuthButton";

// export const revalidate = 60; // re-fetch at most once a minute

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

export default async function Home() {
  "use cache"

  cacheLife({ revalidate: 60 })
  cacheTag("articles")

  const [articles, categories] = await Promise.all([
    prisma.articles.findMany({
      where: { status: "published" },
      orderBy: { postdate: "desc" },
      take: 10,
      include: { authors: true, categories: true },
    }),
    prisma.categories.findMany({
      where: { parent_id: null },
      orderBy: { name: "asc" },
    }),
  ]);

  const [featured, ...rest] = articles;

  return (
    <div className="min-h-screen bg-white text-zinc-900 dark:bg-black dark:text-zinc-50">
      {/* Header */}

      <AuthProvider>
        <header className="sticky top-0 z-50 border-b border-gray-200 bg-white/80 backdrop-blur-md">
          <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
            <section className="flex max-w-6xl items-center justify-start gap-5">
              {/* <a href="/">
                  <img src="/assets/rafale_c_f3.png" alt="me" className="w-16 " />
                </a> */}
              {/* <Image src="/assets/Here_Want_a_Hug.svg" alt="me" width={64} height={64} unoptimized={true}/> */}
              <a href="/" className="text-lg font-semibold text-gray-900">
                Aviation News
              </a>
            </section>

            <nav className="hidden items-center gap-8 md:flex">
              <a
                href="/"
                className="text-sm font-medium text-gray-600 hover:text-gray-900"
              >
                Home
              </a>
              <a
                href="/foryou"
                className="text-sm font-medium text-gray-600 hover:text-gray-900"
              >
                For You
              </a>
              {/* <a
                href="/contact"
                className="text-sm font-medium text-gray-600 hover:text-gray-900"
              >
                Contact
              </a> */}
              <AuthButton />
            </nav>
          </div>
        </header>
      </AuthProvider>

      <main className="mx-auto max-w-5xl px-4 py-8">
        {!featured ? (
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

            {/* Latest articles */}
            {rest.length > 0 && (
              <section className="mt-8">
                <h2 className="mb-4 text-lg font-semibold">Latest</h2>
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {rest.map((a) => (
                    <article
                      key={a.id}
                      className="rounded-xl border border-zinc-200 p-4 dark:border-zinc-800"
                    >
                      <p className="text-xs font-semibold uppercase tracking-wide text-blue-600">
                        {a.categories.name}
                      </p>
                      <h3 className="mt-1 text-lg font-semibold leading-snug">
                        <Link
                          href={`/articles/${a.slug}`}
                          className="hover:underline"
                        >
                          {a.headline}
                        </Link>
                      </h3>
                      <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
                        {excerpt(a.main)}
                      </p>
                      <p className="mt-3 text-xs text-zinc-500">
                        {a.authors.name} · {formatDate(a.postdate)}
                      </p>
                    </article>
                  ))}
                </div>
              </section>
            )}
          </>
        )}
      </main>

      <footer className="border-t border-zinc-200 py-6 text-center text-sm text-zinc-500 dark:border-zinc-800">
        © {new Date().getFullYear()} The Daily News
      </footer>
    </div>
  );
}
