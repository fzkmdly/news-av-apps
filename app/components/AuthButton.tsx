"use client"

import { useAuth } from "./AuthProvider";
import Link from 'next/link'
import Logout from "./Logout";

export default function AuthButton() { 
    const { user, loading } = useAuth()

    return user ? (
      <>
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
      </>
    ) : (
      <Link
        href="/login"
        className="rounded-lg bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-700"
      >
        Login
      </Link>
    );
}