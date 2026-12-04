import { cacheLife } from "next/cache";

async function getYear() {
  "use cache";
  cacheLife("max");
  return new Date().getFullYear();
}

export default async function SiteFooter() {
  const year = await getYear();

  return (
    <footer className="border-t border-zinc-200 py-6 text-center text-sm text-zinc-500 dark:border-zinc-800">
      © {year} The Daily News
    </footer>
  );
}
