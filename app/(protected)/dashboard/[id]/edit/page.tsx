import { Suspense } from "react";
import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getAuthor } from "@/lib/auth-server";
import EditForm from "./EditForm";

async function EditContent({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  const author = await getAuthor();
  if (!author) redirect("/login");

  const [article, categories] = await Promise.all([
    prisma.articles.findFirst({ where: { id, author_id: author.id } }),
    prisma.categories.findMany({
      orderBy: { name: "asc" },
      select: { id: true, name: true },
    }),
  ]);

  if (!article) notFound();

  return (
    <EditForm
      categories={categories}
      article={{
        id: article.id,
        headline: article.headline,
        main: article.main,
        category_id: article.category_id,
        status: article.status,
        cover_image: article.cover_image
      }}
    />
  );
}

export default function EditArticlePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense
      fallback={<p className="p-10 text-center text-zinc-500">Loading...</p>}
    >
      <EditContent params={params} />
    </Suspense>
  );
}
