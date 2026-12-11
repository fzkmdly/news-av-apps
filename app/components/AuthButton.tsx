"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { useAuth } from "./AuthProvider";
import Logout from "./Logout";

export default function AuthButton() {
  const { user, loading } = useAuth();
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname();

  // Close after navigating
  useEffect(() => setOpen(false), [pathname]);

  // Close on outside click or Escape
  useEffect(() => {
    if (!open) return;
    const onClick = (e: MouseEvent) => {
      if (!menuRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  // Avoid flashing "Log in" while the session loads
  if (loading) return <div className="h-8 w-20" aria-hidden />;

  if (!user) {
    return (
      <div className="flex gap-4 text-sm font-medium">
        <Link href="/login" className="py-1.5 hover:underline">
          Log in
        </Link>
        <Link
          href="/register"
          className="rounded-full bg-zinc-900 px-4 py-1.5 text-white dark:bg-zinc-50 dark:text-black"
        >
          Register
        </Link>
      </div>
    );
  }

  const linkClass =
    "text-sm font-medium text-gray-600 hover:text-gray-900 dark:text-zinc-400 dark:hover:text-zinc-50";
  const itemClass =
    "block px-4 py-2 text-sm hover:bg-zinc-100 dark:hover:bg-zinc-800";

  return (
    <>
      {/* Desktop */}
      <div className="hidden items-center gap-4 sm:flex">
        <Link href="/dashboard" className={linkClass}>
          Dashboard
        </Link>
        <Link href="/profile" className={linkClass}>
          My Profile
        </Link>
        <Logout />
      </div>

      {/* Mobile */}
      <div ref={menuRef} className="relative sm:hidden">
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          aria-haspopup="menu"
          className="rounded-full px-3 py-1.5 text-sm font-medium"
        >
          ☰
        </button>

        {open && (
          <div
            role="menu"
            className="absolute right-0 z-20 mt-2 w-44 rounded-lg border border-zinc-200 bg-white py-1 shadow-lg dark:border-zinc-800 dark:bg-zinc-900"
          >
            <Link href="/dashboard" role="menuitem" className={itemClass}>
              Dashboard
            </Link>
            <Link href="/profile" role="menuitem" className={itemClass}>
              My Profile
            </Link>
            <div className={itemClass}>
              <Logout />
            </div>
          </div>
        )}
      </div>
    </>
  );
}
