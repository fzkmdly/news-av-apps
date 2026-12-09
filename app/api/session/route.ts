import { NextResponse } from "next/server";
import { adminAuth } from "../firebase/firebase-admin";

const EXPIRES_IN = 60 * 60 * 24 * 5 * 1000;

export async function POST(req: Request) {
  const { idToken } = await req.json();

  try {
    const sessionCookies = await adminAuth.createSessionCookie(idToken, {
        expiresIn: EXPIRES_IN
    })

      const res = await NextResponse.json({ ok: true })

      res.cookies.set('session', sessionCookies, {
        maxAge: EXPIRES_IN / 1000,
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        path: '/'
      })

      return res
  } catch (error) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
}

export async function DELETE() {
    const res = NextResponse.json({ ok: true });
    res.cookies.set("session", "", { maxAge: 0, path: "/" });
    return res;
}
