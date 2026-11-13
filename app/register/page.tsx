"use client";

import { createUserWithEmailAndPassword } from "firebase/auth";
import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { auth } from "../api/firebase/firabase";

export default function Register() { 
    const router = useRouter();
    const [error, setError] = useState("");
    const [busy, setBusy] = useState(false);

    async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
      e.preventDefault();
      setBusy(true);
      setError("");

      const { email, password, fullname, bio } = Object.fromEntries(
        new FormData(e.currentTarget).entries(),
      ) as { email: string; password: string; fullname: string; bio: string };

      try {
        const { user } = await createUserWithEmailAndPassword(
          auth,
          email,
          password,
        );
        const token = await user.getIdToken();

        const res = await fetch("/api/account", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ fullname, email, bio }),
        });

        if (!res.ok) {
          await user.delete(); // roll back the Firebase account
          throw new Error("Could not save profile");
        }

        router.push("/login");
      } catch (err: any) {
        console.error(err);
        if (err.code === "auth/email-already-in-use")
          setError("Email already registered.");
        else if (err.code === "auth/weak-password")
          setError("Password is too weak.");
        else setError("Registration failed. Please try again.");
      } finally {
        setBusy(false);
      }
    }

    return (
      <div className="mx-auto max-w-sm p-6">
        <form
          onSubmit={handleSubmit}
          className="space-y-4 rounded-xl border p-6 shadow-sm"
        >
          <h1 className="text-xl font-semibold">Register</h1>
          <input
            type="text"
            name="fullname"
            required
            placeholder="Full name"
            className="w-full rounded-lg border p-2"
          />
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
          <textarea
            name="bio"
            required
            placeholder="Bio"
            className="w-full rounded-lg border p-2"
          />
          <button
            type="submit"
            disabled={busy}
            className="w-full rounded-lg bg-blue-600 py-2 font-medium text-white disabled:opacity-50"
          >
            {busy ? "Registering in..." : "Register"}
          </button>
          {error && <p className="text-red-600">{error}</p>}
        </form>
      </div>
    );
}