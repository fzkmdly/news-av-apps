import Link from "next/link";
import { cacheLife, cacheTag } from "next/cache";
import { prisma } from "@/lib/prisma";
import AuthButton from "./AuthButton";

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
      <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4">
        <Link href="/" className="text-2xl font-bold tracking-tight">
          The Daily News
        </Link>
        <AuthButton />
      </div>

      <nav className="mx-auto flex max-w-5xl gap-5 overflow-x-auto px-4 pb-3 text-sm text-zinc-600 dark:text-zinc-400">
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
      </nav>
    </header>
  );
}
