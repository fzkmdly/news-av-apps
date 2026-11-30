// app/(protected)/layout.tsx
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/session-verifier";

async function AuthGate({ children }: { children: React.ReactNode }) {
  const session = await getSession();
  console.log(session)
  if (!session) redirect("/login");
  return <>{children}</>;
}

export default function ProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense
      fallback={<p className="p-10 text-center text-zinc-500">Loading...</p>}
    >
      <AuthGate>{children}</AuthGate>
    </Suspense>
  );
}
