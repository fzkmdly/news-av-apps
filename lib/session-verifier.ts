import { cookies } from "next/headers";
import { adminAuth } from "../app/api/firebase/firebase-admin";
import "server-only";
import { connection } from "next/server";

export async function getSession() {
  await connection(); // "this runs per request, don't prerender it"

  const cookie = (await cookies()).get("session")?.value;
  if (!cookie) return null;
  try {
    return await adminAuth.verifySessionCookie(cookie, true);
  } catch {
    return null;
  }
}