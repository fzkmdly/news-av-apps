"use client"

import { auth } from "@/app/api/firebase/firabase";
import Logout from "@/app/components/Logout";
import { onAuthStateChanged, signOut, User } from "firebase/auth";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";

export default function Account() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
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
      return data;
    }
  }, []);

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

  async function handleLogout() {
    await fetch("/api/session", { method: "DELETE" });
    await signOut(auth);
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
    </div>
  );
}
