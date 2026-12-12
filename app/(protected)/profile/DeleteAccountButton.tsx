"use client";

import { auth } from "@/app/api/firebase/firabase";
import {
  EmailAuthProvider,
  GoogleAuthProvider,
  reauthenticateWithCredential,
  reauthenticateWithPopup,
  signOut,
  User,
} from "firebase/auth";
import React, { useRef, useState } from "react";

export default function DeleteAccountButton({ user }: { user: User | null }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const usesPassword = user?.providerData.some(
    (p) => p.providerId === "password",
  );

  function close() {
    dialogRef.current?.close();
    setPassword("");
    setError("");
  }

  async function handleDeleteAccount(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!user) return;
    setBusy(true);
    setError("");

    try {
      if (usesPassword && user.email) {
        const credential = EmailAuthProvider.credential(user.email, password);
        await reauthenticateWithCredential(user, credential);
      } else {
        throw new Error("unsupported-provider");
      }

      const token = await user.getIdToken(true);

      const res = await fetch("/api/account", {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error("delete-failed");

      // 4. Clear the session. Your onAuthStateChanged redirects to /login
      await fetch("/api/session", { method: "DELETE" });
      await signOut(auth);
    } catch (err) {
      const code = (err as { code?: string }).code;
      switch (code) {
        case "auth/invalid-credential":
        case "auth/wrong-password":
          setError(
            "That password isn't correct. Your account has not been deleted.",
          );
          break;

        case "recent-login-required":
          setError("Please enter your password again and retry.");
          break;

        case "auth/popup-closed-by-user":
          setError("Sign-in was cancelled. Your account has not been deleted.");
          break;

        case "auth/too-many-requests":
          setError("Too many attempts. Wait a few minutes and try again.");
          break;

        default:
          setError(
            "We couldn't finish deleting your account. Please try again.",
          );
          break;
      }
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={() => dialogRef.current?.showModal()}
        disabled={!user}
        className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
      >
        Delete
      </button>

      <dialog
        ref={dialogRef}
        aria-labelledby="delete-title"
        onCancel={(e) => {
          e.preventDefault();
          if (!busy) close();
        }}
        className="m-auto w-[calc(100%-2rem)] max-w-md rounded-xl border border-zinc-200 bg-white p-6 text-zinc-900 backdrop:bg-black/60 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-50"
      >
        <form onSubmit={handleDeleteAccount} className="space-y-4">
          <h2 id="delete-title" className="text-lg font-semibold">
            Are you sure you want to delete your account?
          </h2>
          <p className="text-sm text-zinc-500">
            Nothing happens until you confirm below. Once you do, your profile
            and login are removed permanently and can&apos;t be recovered.
          </p>

          {usesPassword ? (
            <label className="block space-y-1 text-sm font-medium">
              <span>Enter your password to confirm</span>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                required
                className="w-full rounded-lg border bg-transparent p-2"
              />
            </label>
          ) : (
            <p className="text-sm">
              You&apos;ll be asked to sign in with Google again.
            </p>
          )}

          {error && (
            <p role="alert" className="text-sm text-red-600">
              {error}
            </p>
          )}

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={close}
              disabled={busy}
              className="rounded-lg border px-4 py-2 text-sm font-medium disabled:opacity-50"
            >
              Keep my account
            </button>
            <button
              type="submit"
              disabled={busy}
              className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
            >
              {busy ? "Deleting..." : "Delete account"}
            </button>
          </div>
        </form>
      </dialog>
    </>
  );
}
