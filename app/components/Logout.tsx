"use client"

import { signOut } from "firebase/auth";
import Link from "next/link";
import { auth } from "../api/firebase/firabase";

export default function Logout() {
    async function handleLogout() {
        await fetch('/api/session', { method: "DELETE" })
        await signOut(auth)
    }

  return (
    <button onClick={handleLogout} className="font-medium hover:underline">
      Logout
    </button>
  );
}
