"use client";

import React, { useEffect, useState } from "react";
import { signInWithEmailAndPassword, signOut } from "firebase/auth";
import { NextResponse } from "next/server";
import { router } from "next/client";
import { auth } from "@/app/api/firebase/firabase";

const inputClass =
  "w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-[15px] text-slate-900 " +
  "placeholder:text-slate-400 transition-shadow " +
  "focus:border-teal-700 focus:outline-none focus:ring-4 focus:ring-teal-700/15 " +
  "disabled:bg-slate-50 disabled:text-slate-500";

function Field({ label, hint, children }: {
  label: string,
  hint?: string,
  children: React.ReactNode
}) { 
  return (<label className="block">
    <span className="mb-1.5 flex items-baseline justify-between text-sm font-medium text-slate-800">
      {label}
      {hint && (
        <span className="text-xs font-normal text-slate-500">{hint}</span>
      )}
    </span>
    {children}
  </label>)
}

export default function Login() {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [showPassword, setShowPassword] = useState<boolean>(false)

  useEffect(() => {
    signOut(auth);
  }, []);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const { email, password } = Object.fromEntries(
      new FormData(e.currentTarget).entries(),
    ) as { email: string; password: string };

    try {
      const cred = await signInWithEmailAndPassword(auth, email, password);
      const idToken = await cred.user.getIdToken();

      const res = await fetch("/api/session", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({ idToken }),
      });

      if (!res.ok) throw new Error("Session failed");

      window.location.assign("/dashboard");
    } catch (err) {
      console.error(err);
      setError("Wrong email or password.");
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-sm p-6">
      <header className="mb-8">
        <h1 className="text-3xl font-semibold tracking-tight text-slate-900">
          Log in your account
        </h1>
        <p className="mt-2 text-slate-600">
          Don't have any account yet?{" "}
          <a
            href="/register"
            className="font-medium text-teal-800 underline underline-offset-4 hover:text-teal-950"
          >
            Register
          </a>
        </p>
      </header>

      <form
        onSubmit={handleSubmit}
        className="space-y-4 rounded-xl border p-6 shadow-sm"
      >
        <h1 className="text-xl font-semibold">Login</h1>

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
              // minLength={8}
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

        <button
          type="submit"
          disabled={busy}
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-teal-800 py-3 text-[15px] font-semibold text-white transition-colors hover:bg-teal-900 focus:outline-none focus-visible:ring-4 focus-visible:ring-teal-700/30 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {busy ? "Loging in..." : "Login"}
        </button>
        {error && <p className="text-red-600">{error}</p>}
      </form>
    </div>
  );
}
