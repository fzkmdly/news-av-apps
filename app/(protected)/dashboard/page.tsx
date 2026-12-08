"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { onAuthStateChanged, signOut, type User } from "firebase/auth";
import { auth } from "@/app/api/firebase/firabase";

type Category = { id: string; name: string };
type Article = {
  id: string;
  headline: string;
  slug: string;
  status: string;
  postdate: string;
  categories: { name: string };
};

export default function Dashboard() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [articles, setArticles] = useState<Article[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(async (u: User) => {
    const token = await u.getIdToken();
    const res = await fetch("/api/database/articles", {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) {
      setError("Could not load your articles.");
    } else {
      const data = await res.json();
      setArticles(data.articles);
      setCategories(data.categories);
    }
    setLoading(false);
  }, []);

  // Wait for Firebase to restore the session, then load data
  useEffect(() => {
    return onAuthStateChanged(auth, (u) => {
      if (!u) {
        router.replace("/login");
        return;
      }
      setUser(u);
      load(u);
    });
  }, [router, load]);

  async function handleCreate(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!user) return;

    const form = e.currentTarget;
    const data = new FormData(form);
    const file = data.get("cover") as File | null;
    data.delete("cover");
    const body: Record<string, unknown> = Object.fromEntries(data.entries());

    setBusy(true);
    setError("");
    try {
       if (file && file.size > 0) {
         const fd = new FormData();
         fd.append("file", file);
         const up = await fetch("/api/database/upload", {
           method: "POST",
           body: fd,
         });
         if (!up.ok) throw new Error("Upload failed");
         body.cover_image = (await up.json()).url;
       }

      const token = await user.getIdToken();
      const res = await fetch("/api/database/articles", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(body),
      });
      if (!res.ok) throw new Error("Failed");

      form.reset();
      await load(user);
    } catch {
      setError("Could not save the article.");
    } finally {
      setBusy(false);
    }
  }

  async function handleDelete(id: string) {
    if (!user || !confirm("Delete this article?")) return;

    const token = await user.getIdToken();
    const res = await fetch(`/api/database/articles/${id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) setArticles((prev) => prev.filter((a) => a.id !== id));
    else setError("Could not delete the article.");
  }

  async function handleLogout() {
    await signOut(auth);
    await fetch('/api/session', {method: "DELETE"})
    router.push("/login");
  }

  const published = articles.filter((a) => a.status === "published").length;

  if (loading) {
    return <p className="p-10 text-center text-zinc-500">Loading...</p>;
  }

  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-900 dark:bg-black dark:text-zinc-50">
      <header className="border-b border-zinc-200 bg-white dark:border-zinc-800 dark:bg-black">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4">
          <Link href="/" className="text-xl font-bold">
            The Daily News
          </Link>
          <div className="flex items-center gap-4 text-sm">
            <span className="text-zinc-500">{user?.email}</span>
            <button
              onClick={handleLogout}
              className="font-medium hover:underline"
            >
              Log out
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl space-y-8 px-4 py-8">
        <h1 className="text-2xl font-semibold">Dashboard</h1>

        {error && <p className="text-red-600">{error}</p>}

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4">
          {[
            ["Total", articles.length],
            ["Published", published],
            ["Drafts", articles.length - published],
          ].map(([label, value]) => (
            <div
              key={label}
              className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900"
            >
              <p className="text-sm text-zinc-500">{label}</p>
              <p className="text-2xl font-semibold">{value}</p>
            </div>
          ))}
        </div>

        {/* New article form */}
        <form
          onSubmit={handleCreate}
          className="space-y-3 rounded-xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900"
        >
          <h2 className="text-lg font-semibold">New article</h2>
          <input
            type="file"
            name="cover"
            accept="image/png,image/jpeg,image/webp"
            className="text-sm"
          />
          <input
            name="headline"
            required
            placeholder="Headline"
            className="w-full rounded-lg border p-2"
          />
          <textarea
            name="main"
            required
            rows={8}
            placeholder="Write your article..."
            className="w-full rounded-lg border p-2"
          />
          <div className="flex flex-wrap gap-3">
            <select
              name="category_id"
              required
              defaultValue=""
              className="rounded-lg border p-2"
            >
              <option value="" disabled>
                Category
              </option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
            <select
              name="status"
              defaultValue="draft"
              className="rounded-lg border p-2"
            >
              <option value="draft">Draft</option>
              <option value="published">Publish now</option>
            </select>
            <button
              type="submit"
              disabled={busy}
              className="ml-auto rounded-lg bg-blue-600 px-5 py-2 font-medium text-white disabled:opacity-50"
            >
              {busy ? "Saving..." : "Save"}
            </button>
          </div>
        </form>

        {/* My articles */}
        <section>
          <h2 className="mb-3 text-lg font-semibold">My articles</h2>
          {articles.length === 0 ? (
            <p className="text-zinc-500">
              You haven&apos;t written anything yet.
            </p>
          ) : (
            <ul className="divide-y divide-zinc-200 rounded-xl border border-zinc-200 bg-white dark:divide-zinc-800 dark:border-zinc-800 dark:bg-zinc-900">
              {articles.map((a) => (
                <Link href={`/dashboard/${a.id}/edit`} key={a.id}>
                  <li key={a.id} className="flex items-center gap-4 p-4">
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-medium">{a.headline}</p>
                      <p className="text-sm text-zinc-500">
                        {a.categories.name} ·{" "}
                        {new Date(a.postdate).toLocaleDateString("en-US", {
                          year: "numeric",
                          month: "short",
                          day: "numeric",
                        })}
                      </p>
                    </div>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                        a.status === "published"
                          ? "bg-green-100 text-green-700"
                          : "bg-zinc-200 text-zinc-700"
                      }`}
                    >
                      {a.status}
                    </span>
                    <button
                      onClick={() => handleDelete(a.id)}
                      className="text-sm text-red-600 hover:underline"
                    >
                      Delete
                    </button>
                  </li>
                </Link>
              ))}
            </ul>
          )}
        </section>
      </main>
    </div>
  );
}
