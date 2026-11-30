"use client";

import { auth } from "@/app/api/firebase/firabase";
import {
  EmailAuthProvider,
  onAuthStateChanged,
  reauthenticateWithCredential,
  signOut,
  updatePassword,
  User,
} from "firebase/auth";
import { useRouter } from "next/navigation";
import React, { useEffect, useState } from "react";

const inputClass =
  "w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-[15px] text-slate-900 " +
  "placeholder:text-slate-400 transition-shadow " +
  "focus:border-teal-700 focus:outline-none focus:ring-4 focus:ring-teal-700/15 " +
  "disabled:bg-slate-50 disabled:text-slate-500";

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

function friendlyError(code: string): string {
  switch (code) {
    case "auth/wrong-password":
    case "auth/invalid-credential":
      return "Your current password is incorrect.";
    case "auth/weak-password":
      return "The new password is too weak.";
    case "auth/too-many-requests":
      return "Too many attempts. Please try again later.";
    case "auth/requires-recent-login":
      return "Please sign in again and retry.";
    default:
      return "Could not update your password. Please try again.";
  }
}

export default function ResetPass() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    return onAuthStateChanged(auth, (u) => {
      if (!u) {
        router.replace("/login");
        return;
      }
      setUser(u);
    });
  }, [router]);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!user || !user.email) return;

    const form = new FormData(e.currentTarget);
    const currentPassword = String(form.get("currentPassword") ?? "");
    const newPassword = String(form.get("password") ?? "");
    const confirmPassword = String(form.get("confirmPassword") ?? "");

    if (newPassword.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setError("");
    setBusy(true);

    try {
      // 1. Reauthenticate (fixes auth/requires-recent-login)
      const credential = EmailAuthProvider.credential(
        user.email,
        currentPassword,
      );
      await reauthenticateWithCredential(user, credential);

      // 2. Now the update is allowed
      await updatePassword(user, newPassword);

      // 3. Only redirect on success
      await fetch("/api/session", { method: "DELETE" });
      await signOut(auth);
      router.replace("/login");
    } catch (err: any) {
      console.error(err?.code, err?.message);
      setError(friendlyError(err?.code ?? ""));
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
        <h1 className="text-xl font-semibold">Reset Password</h1>

        <Field label="Current Password">
          <input
            type="password"
            name="currentPassword"
            required
            autoComplete="current-password"
            placeholder="Your current password"
            disabled={busy}
            className={inputClass}
          />
        </Field>

        <Field label="New Password" hint="At least 8 characters">
          <div className="relative">
            <input
              type={showPassword ? "text" : "password"}
              name="password"
              required
              minLength={8}
              autoComplete="new-password"
              placeholder="Create a new password"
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

        <Field label="Confirm New Password" hint="At least 8 characters">
          <input
            type={showPassword ? "text" : "password"}
            name="confirmPassword"
            required
            minLength={8}
            autoComplete="new-password"
            placeholder="Confirm your new password"
            disabled={busy}
            className={inputClass}
          />
        </Field>

        <button
          type="submit"
          disabled={busy}
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-teal-800 py-3 text-[15px] font-semibold text-white transition-colors hover:bg-teal-900 focus:outline-none focus-visible:ring-4 focus-visible:ring-teal-700/30 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {busy ? "Updating..." : "Update password"}
        </button>

        {error && <p className="text-sm text-red-600">{error}</p>}
      </form>
    </div>
  );
}
