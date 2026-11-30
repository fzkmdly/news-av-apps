import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/session-verifier";

async function Gate({ children }: { children: React.ReactNode }) {
  const session = await getSession();
  console.log(session)
  if (session) redirect("/dashboard");
  return <>{children}</>;
}

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense fallback={null}>
      <Gate>{children}</Gate>
    </Suspense>
  );
}
