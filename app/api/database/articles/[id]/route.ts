import { NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getAuthor } from "@/lib/auth-server";

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const author = await getAuthor(req);
  if (!author)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;

  // author_id in the filter means you can only delete your own articles
  const result = await prisma.articles.deleteMany({
    where: { id, author_id: author.id },
  });

  if (result.count === 0) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  revalidateTag("articles", "max");
  return NextResponse.json({ ok: true });
}
