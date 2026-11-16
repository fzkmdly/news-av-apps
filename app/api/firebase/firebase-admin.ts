import { cert, getApps, initializeApp } from "firebase-admin";
import { getAuth } from "firebase-admin/auth";

const app =
  getApps()[0] ??
  initializeApp({
    credential: cert({
      privateKey: process.env.NEXT_PUBLIC_FIREBASE_PRIVATEKEY,
      projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
      clientEmail: process.env.NEXT_PUBLIC_FIREBASE_CLIENTEMAIL
    }),
  });

export const adminAuth = getAuth(app)