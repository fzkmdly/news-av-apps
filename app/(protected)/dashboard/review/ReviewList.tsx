"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type Item = {
  id: string;
  title: string;
  author: string;
  category: string;
  postdate: string;
};

type Action = "approve" | "reject";

export default function ReviewList({ items }: { items: Item[] }) {
  const router = useRouter();
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function review(id: string, action: Action) {
    setBusyId(id);
    setError(null);
    try {
      const res = await fetch(`/api/database/articles/${id}/review`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => null);
        throw new Error(data?.error ?? "Something went wrong");
      }
      router.refresh(); // re-runs the server component, article disappears from the list
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong");
    } finally {
      setBusyId(null);
    }
  }

  if (items.length === 0) {
    return <p className="text-gray-500">No articles are waiting for review.</p>;
  }

  return (
    <div>
      {error && (
        <p
          role="alert"
          className="mb-4 rounded border border-red-300 bg-red-50 p-3 text-sm text-red-700"
        >
          {error}
        </p>
      )}
      <ul className="divide-y rounded border">
        {items.map((a) => (
          <li
            key={a.id}
            className="flex items-center justify-between gap-4 p-4"
          >
            <div className="min-w-0">
              <p className="truncate font-medium">{a.title}</p>
              <p className="text-sm text-gray-500">
                {a.author} · {a.category} ·{" "}
                {new Date(a.postdate).toLocaleDateString("en-GB")}
              </p>
            </div>
            <div className="flex shrink-0 gap-2">
              <button
                onClick={() => review(a.id, "reject")}
                disabled={busyId === a.id}
                className="rounded border px-3 py-1.5 text-sm hover:bg-gray-50 disabled:opacity-50"
              >
                Reject
              </button>
              <button
                onClick={() => review(a.id, "approve")}
                disabled={busyId === a.id}
                className="rounded bg-green-600 px-3 py-1.5 text-sm text-white hover:bg-green-700 disabled:opacity-50"
              >
                Approve
              </button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
