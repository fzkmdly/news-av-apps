import { getSession } from "@/lib/session-verifier";
import { redirect } from "next/navigation";
import React from "react";

export const instant = false;

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSession();
  if (!session) redirect('/login');
  return <>{children}</>;
}
