import { Suspense } from "react";
import { getAuthor } from "@/lib/auth-server";
import { prisma } from "@/lib/prisma";
import { isEditor } from "@/lib/roles";
import { notFound, redirect } from "next/navigation";
import ReviewList from "./ReviewList";

async function ReviewContent() {
  const author = await getAuthor();
  if (!author) redirect("/login");
  if (!isEditor(author)) notFound();

  const pending = await prisma.articles.findMany({
    where: { status: "pending" },
    orderBy: { postdate: "asc" }, // oldest first
    include: {
      authors: { select: { name: true } },
      categories: { select: { name: true } },
    },
  });

  const items = pending.map((a) => ({
    id: String(a.id),
    title: a.headline,
    author: a.authors?.name ?? "Unknown author",
    category: a.categories?.name ?? "Uncategorized",
    postdate: a.postdate.toISOString(),
  }));

  return <ReviewList items={items} />;
}

export default function ReviewPage() {
  return (
    <main className="mx-auto max-w-3xl p-6">
      <h1 className="mb-6 text-2xl font-semibold">Pending articles</h1>
      <Suspense fallback={<p className="text-sm text-gray-500">Loading…</p>}>
        <ReviewContent />
      </Suspense>
    </main>
  );
}
