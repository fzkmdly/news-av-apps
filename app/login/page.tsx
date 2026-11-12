"use client";

import { useState } from "react";
import { signInWithEmailAndPassword } from "firebase/auth";
import { auth } from "../api/firebase/firabase";


export default function Login() {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const { email, password } = Object.fromEntries(
      new FormData(e.currentTarget).entries(),
    ) as { email: string; password: string };

    try {
      const cred = await signInWithEmailAndPassword(auth, email, password);
    //   const idToken = await cred.user.getIdToken();

    //   await fetch("/api/session", {
    //     method: "POST",
    //     headers: {
    //       "Content-Type": "application/json",
    //       Accept: "application/json",
    //     },
    //     body: JSON.stringify({ idToken }),
    //   });
    } catch (err) {
      console.error(err);
      setError("Wrong email or password.");
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-sm p-6">
      <form
        onSubmit={handleSubmit}
        className="space-y-4 rounded-xl border p-6 shadow-sm"
      >
        <h1 className="text-xl font-semibold">Login</h1>
        <input
          name="email"
          type="email"
          required
          placeholder="Email"
          className="w-full rounded-lg border p-2"
        />
        <input
          name="password"
          type="password"
          required
          placeholder="Password"
          className="w-full rounded-lg border p-2"
        />
        <button
          type="submit"
          disabled={busy}
          className="w-full rounded-lg bg-blue-600 py-2 font-medium text-white disabled:opacity-50"
        >
          {busy ? "Signing in..." : "Login"}
        </button>
        {error && <p className="text-red-600">{error}</p>}
      </form>
    </div>
  );
}
