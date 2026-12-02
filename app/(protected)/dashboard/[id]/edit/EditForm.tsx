"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type Props = {
  article: {
    id: string;
    headline: string;
    main: string;
    category_id: string;
    status: string;
  };
  categories: { id: string; name: string }[];
};

export default function EditForm({ article, categories }: Props) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function handleEdit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const body = Object.fromEntries(new FormData(form).entries());

    setBusy(true);
    setError("");
    try {
      const res = await fetch(`/api/database/articles/${article.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (!res.ok) throw new Error();

      router.push("/dashboard");
      router.refresh();
    } catch {
      setError("Could not save your changes.");
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <form
        onSubmit={handleEdit}
        className="space-y-3 rounded-xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900"
      >
        <h2 className="text-lg font-semibold">Edit article</h2>

        <input
          name="headline"
          required
          defaultValue={article.headline}
          placeholder="Headline"
          className="w-full rounded-lg border p-2"
        />
        <textarea
          name="main"
          required
          rows={10}
          defaultValue={article.main}
          className="w-full rounded-lg border p-2"
        />

        <div className="flex flex-wrap gap-3">
          <select
            name="category_id"
            required
            defaultValue={article.category_id}
            className="rounded-lg border p-2"
          >
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
          <select
            name="status"
            defaultValue={article.status}
            className="rounded-lg border p-2"
          >
            <option value="draft">Draft</option>
            <option value="published">Published</option>
          </select>
          <button
            type="submit"
            disabled={busy}
            className="ml-auto rounded-lg bg-blue-600 px-5 py-2 font-medium text-white disabled:opacity-50"
          >
            {busy ? "Saving..." : "Save changes"}
          </button>
        </div>

        {error && <p className="text-red-600">{error}</p>}
      </form>
    </div>
  );
}
