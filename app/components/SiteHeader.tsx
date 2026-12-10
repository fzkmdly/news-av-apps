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
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-x-4 gap-y-3 px-4 py-4">
        <Link href="/" className="text-2xl font-bold tracking-tight">
          The Daily News
        </Link>

        <AuthButton />
      </div>

      <nav className="mx-auto flex max-w-5xl overflow-x-auto px-4 pb-3 items-center text-sm text-zinc-600 dark:text-zinc-400">
        <div className="flex gap-5">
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
        <Form
          action="/"
          className="order-last w-full sm:order-0 sm:ml-auto sm:w-64"
        >
          <input
            name="q"
            type="search"
            placeholder="Search articles..."
            className="w-full rounded-full border border-zinc-300 bg-transparent px-4 py-1.5 text-sm dark:border-zinc-700"
          />
        </Form>
      </nav>
    </header>
  );
}
