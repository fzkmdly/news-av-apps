"use client"

import { auth } from "@/app/api/firebase/firabase";
import Logout from "@/app/components/Logout";
import { onAuthStateChanged, signOut, User } from "firebase/auth";
import Link from "next/link";
import { useRouter } from "next/navigation";
import React, { useCallback, useEffect, useState } from "react";

type Article = {
  id: string;
  headline: string;
  slug: string;
  status: string;
  postdate: string;
  categories: { name: string };
};

interface UserAccount { 
  id: string | null,
  name: string | null,
  email: string | null,
  bio: string | null
}

type Status = "Idle" | "Loading" | "Updated" | "Error";

export default function Account() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [data, setData] = useState<UserAccount | null>(null);
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [status, setStatus] = useState<Status>("Idle");

  const load = useCallback(async (u: User) => {
    const token = await u.getIdToken();
    const res = await fetch("/api/database/articles", {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) {
      setError("Could not load your articles.");
    } else {
      const data = await res.json();
      setArticles(data.articles)
    }
  }, []);

  const userLoad = useCallback(async (u: User) => {
    const token = await u.getIdToken();
    const res = await fetch("/api/account", {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) {
      setError("Could not load your articles.");
    } else {
      const datas = await res.json();
      setData(datas.user)
    }
  }, [])

  useEffect(() => {
    return onAuthStateChanged(auth, (u) => {
      if (!u) {
        router.replace("/login");
        return;
      }
      console.log(auth.currentUser)
      setUser(u);
      load(u);
      userLoad(u)
    });
  }, [router, load]);

  async function handleLogout() {
    await fetch("/api/session", { method: "DELETE" });
    await signOut(auth);
  }

  async function handleSave(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!user) return;

    const formData = e.currentTarget
    const body = Object.fromEntries(new FormData(formData).entries())

    try {
      const token = await user.getIdToken()
      const res = await fetch("/api/account", {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(body),
      });
      if (!res.ok) throw new Error();
    } catch (error) {
      setError("Could not save the your changes.");
    }
  }

  function handleResetPassword() { }

  function handleDeleteAccount() { }

  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-900 dark:bg-black dark:text-zinc-50">
      <header className="border-b border-zinc-200 bg-white dark:border-zinc-800 dark:bg-black">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4">
          <Link href="/" className="text-xl font-bold">
            The Daily News
          </Link>
          <div className="flex items-center gap-4 text-sm">
            <Link href="/dashboard" className="hover:underline">
              Dashboard
            </Link>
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

      <main className="mx-auto max-w-2xl space-y-6 px-4 py-8">
        <h1 className="text-2xl font-semibold">My profile</h1>

        {error && <p className="text-red-600">{error}</p>}

        {/* Avatar + summary */}
        <section className="flex items-center gap-4 rounded-xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-blue-600 text-2xl font-semibold text-white">
            {/* first letter of name, e.g. profile?.name?.[0] */}J
          </div>
          <div className="min-w-0">
            <p className="truncate text-lg font-semibold">{data?.name}</p>
            <p className="truncate text-sm text-zinc-500">{user?.email}</p>
          </div>
          <div className="ml-auto text-right text-sm text-zinc-500">
            <p className="text-xl font-semibold text-zinc-900 dark:text-zinc-50">
              {articles.length}
            </p>
            <p>Articles</p>
          </div>
        </section>

        {/* Edit form */}
        <form
          onSubmit={handleSave}
          className="space-y-4 rounded-xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900"
        >
          <h2 className="text-lg font-semibold">Edit details</h2>

          <div className="space-y-1">
            <label htmlFor="fullname" className="text-sm font-medium">
              Full name
            </label>
            <input
              id="fullname"
              name="fullname"
              type="text"
              defaultValue={data?.name ?? ""}
              required
              className="w-full rounded-lg border p-2"
            />
          </div>

          <div className="space-y-1">
            <label htmlFor="email" className="text-sm font-medium">
              Email
            </label>
            <input
              id="email"
              name="email"
              type="email"
              value={user?.email ?? ""}
              disabled
              readOnly
              className="w-full cursor-not-allowed rounded-lg border bg-zinc-100 p-2 text-zinc-500 dark:bg-zinc-800"
            />
            <p className="text-xs text-zinc-500">
              Email can&apos;t be changed here.
            </p>
          </div>

          <div className="space-y-1">
            <label htmlFor="bio" className="text-sm font-medium">
              Bio
            </label>
            <textarea
              id="bio"
              name="bio"
              rows={4}
              defaultValue={data?.bio ?? ""}
              className="w-full rounded-lg border p-2"
            />
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              className="rounded-lg bg-blue-600 px-5 py-2 font-medium text-white disabled:opacity-50"
              disabled={ status === "Loading"}
            >
              {status === "Loading" ? "Sending..." : "Save"}
            </button>
          </div>
        </form>

        {/* Password */}
        <section className="flex items-center justify-between gap-4 rounded-xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
          <div>
            <h2 className="text-lg font-semibold">Password</h2>
            <p className="text-sm text-zinc-500">
              We&apos;ll email you a link to set a new one.
            </p>
          </div>
          <button
            type="button"
            onClick={handleResetPassword}
            className="rounded-lg border px-4 py-2 text-sm font-medium hover:bg-zinc-100 dark:hover:bg-zinc-800"
          >
            Reset password
          </button>
        </section>

        {/* Danger zone */}
        <section className="flex items-center justify-between gap-4 rounded-xl border border-red-200 bg-white p-6 dark:border-red-900 dark:bg-zinc-900">
          <div>
            <h2 className="text-lg font-semibold text-red-600">
              Delete account
            </h2>
            <p className="text-sm text-zinc-500">
              This permanently removes your profile.
            </p>
          </div>
          <button
            type="button"
            onClick={handleDeleteAccount}
            className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white"
          >
            Delete
          </button>
        </section>
      </main>
    </div>
  );
}
