"use client";

import { useMemo, useState } from "react";
import Link from "next/link";

type Item = { id: string; headline: string; slug: string };

export default function Search({ articles }: { articles: Item[] }) {
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q
      ? articles.filter((a) => a.headline.toLowerCase().includes(q))
      : [];
  }, [articles, query]);

  return (
    <div>
      <input
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search articles"
        className="my-3 w-full rounded-lg border p-3 text-sm"
      />
      {filtered.map((a) => (
        <Link
          key={a.id}
          href={`/articles/${a.slug}`}
          className="block py-1 hover:underline"
        >
          {a.headline}
        </Link>
      ))}
    </div>
  );
}
