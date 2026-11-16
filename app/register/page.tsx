"use client";

import { createUserWithEmailAndPassword } from "firebase/auth";
import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { auth } from "../api/firebase/firabase";

function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 flex items-baseline justify-between text-sm font-medium text-slate-800">
        {label}
        {hint && (
          <span className="text-xs font-normal text-slate-500">{hint}</span>
        )}
      </span>
      {children}
    </label>
  );
}

const inputClass =
  "w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-[15px] text-slate-900 " +
  "placeholder:text-slate-400 transition-shadow " +
  "focus:border-teal-700 focus:outline-none focus:ring-4 focus:ring-teal-700/15 " +
  "disabled:bg-slate-50 disabled:text-slate-500";

export default function Register() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [showPassword, setShowPassword] = useState<boolean>(false);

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
    <section className="flex items-center justify-center px-6 py-12 sm:px-10">
      <div className="w-full max-w-md">
        <header className="mb-8">
          <h1 className="text-3xl font-semibold tracking-tight text-slate-900">
            Create your account
          </h1>
          <p className="mt-2 text-slate-600">
            Already registered?{" "}
            <a
              href="/login"
              className="font-medium text-teal-800 underline underline-offset-4 hover:text-teal-950"
            >
              Log in
            </a>
          </p>
        </header>

        <form
          onSubmit={handleSubmit}
          className="space-y-4 rounded-xl border p-6 shadow-sm"
        >
          <h1 className="text-xl font-semibold">Register</h1>

          <Field label="Full name">
            <input
              type="text"
              name="fullname"
              required
              placeholder="Full name"
              className={inputClass}
            />
          </Field>

          <Field label="Email">
            <input
              name="email"
              type="email"
              required
              placeholder="Email"
              className={inputClass}
            />
          </Field>

          <Field label="Password" hint="At least 8 characters">
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                name="password"
                required
                minLength={8}
                autoComplete="new-password"
                placeholder="Create a password"
                disabled={busy}
                className={`${inputClass} pr-16`}
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-pressed={showPassword}
                className="absolute inset-y-0 right-0 rounded-r-lg px-3.5 text-sm font-medium text-slate-600 hover:text-slate-900 focus:outline-none focus-visible:ring-4 focus-visible:ring-teal-700/15"
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>
          </Field>
          <Field label="Bio">
            <textarea
              name="bio"
              required
              placeholder="Bio"
              className={inputClass + " resize-none"}
            />
          </Field>

          <button
            type="submit"
            disabled={busy}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-teal-800 py-3 text-[15px] font-semibold text-white transition-colors hover:bg-teal-900 focus:outline-none focus-visible:ring-4 focus-visible:ring-teal-700/30 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {busy ? "Registering in..." : "Register"}
          </button>

          {error && <p className="text-red-600">{error}</p>}
        </form>
      </div>
    </section>
  );
}
