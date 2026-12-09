import { NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getAuthor } from "@/lib/auth-server";
import { isEditor } from "@/lib/roles";

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const author = await getAuthor();
  if (!author || !isEditor(author)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await params;
  const { action } = await req.json(); // "approve" | "reject"

  const result = await prisma.articles.updateMany({
    where: { id, status: "pending" }, // only pending articles can be reviewed
    data: { status: action === "approve" ? "published" : "draft" },
  });

  if (result.count === 0) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  revalidateTag("articles", "max");
  return NextResponse.json({ ok: true });
}
