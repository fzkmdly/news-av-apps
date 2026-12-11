import Link from "next/link";
import { cacheLife, cacheTag } from "next/cache";
import { prisma } from "@/lib/prisma";
import AuthButton from "./AuthButton";
import Form from "next/form";

async function getNavCategories() {
  "use cache";
  cacheLife({ revalidate: 300 });
  cacheTag("categories");

  return prisma.categories.findMany({
    where: { parent_id: null },
    orderBy: { name: "asc" },
    select: { id: true, name: true, slug: true },
  });
}

export default async function SiteHeader() {
  const categories = await getNavCategories();

  return (
    <header className="border-b border-zinc-200 dark:border-zinc-800">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-4">
        <Link
          href="/"
          className="truncate text-xl font-bold tracking-tight sm:text-2xl"
        >
          NewsAv
        </Link>
        <div className="shrink-0">
          <AuthButton />
        </div>
      </div>

      <nav className="mx-auto flex max-w-5xl flex-col gap-3 px-4 pb-3 text-sm text-zinc-600 sm:flex-row sm:items-center sm:gap-6 dark:text-zinc-400">
        {/* Only this part scrolls horizontally */}
        <div className="-mx-4 flex min-w-0 gap-5 overflow-x-auto px-4 py-1 [scrollbar-none] sm:mx-0 sm:px-0 [&::-webkit-scrollbar]:hidden">
          <Link
            href="/"
            className="whitespace-nowrap hover:text-zinc-900 dark:hover:text-zinc-50"
          >
            Home
          </Link>
          {categories.map((c) => (
            <Link
              key={c.id}
              href={`/category/${c.slug}`}
              className="whitespace-nowrap hover:text-zinc-900 dark:hover:text-zinc-50"
            >
              {c.name}
            </Link>
          ))}
        </div>

        <Form action="/" className="w-full sm:ml-auto sm:w-64 sm:shrink-0">
          <input
            name="q"
            type="search"
            placeholder="Search articles..."
            className="w-full rounded-full border border-zinc-300 bg-transparent px-4 py-2 text-base sm:py-1.5 sm:text-sm dark:border-zinc-700"
          />
        </Form>
      </nav>
    </header>
  );
}
