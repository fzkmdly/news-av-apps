"use client"

import { useAuth } from "./AuthProvider";
import Link from 'next/link'
import Logout from "./Logout";

export default function AuthButton() { 
    const { user, loading } = useAuth()

    return user ? (
      <div className="flex gap-4 text-sm font-medium">
        <Link
          href="/dashboard"
          className="text-sm font-medium text-gray-600 hover:text-gray-900"
        >
          Dashboard
        </Link>
        <Link
          href="/profile"
          className="text-sm font-medium text-gray-600 hover:text-gray-900"
        >
          My Profile
        </Link>
        <Logout />
      </div>
    ) : (
      <div className="flex gap-4 text-sm font-medium">
        <Link href="/login" className="hover:underline py-1.5">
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