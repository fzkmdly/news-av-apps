import { NextRequest, NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getAuthor } from "@/lib/auth-server";

function slugify(text: string) {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
    .slice(0, 60);
}

const coverOk = (u: unknown): u is string =>
  typeof u === "string" &&
  /^https:\/\/[a-z0-9-]+\.public\.blob\.vercel-storage\.com\//.test(u);

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const author = await getAuthor();
  const { id } = await params;
  if (!author)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const [article, categories] = await Promise.all([
    await prisma.articles.findUnique({
      where: {id, author_id: author.id}
    }),
    await prisma.categories.findMany({ orderBy: {name: 'asc'}})
  ]);
  return NextResponse.json({ article, categories });
}

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const author = await getAuthor();
  if (!author)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const { headline, main, category_id, status, cover_image } = await req.json();

  if (!headline?.trim() || !main?.trim() || !category_id) {
    return NextResponse.json({ error: "Missing fields" }, { status: 400 });
  }

  const result = await prisma.articles.updateMany({
    where: { id, author_id: author.id }, // ownership check
    data: {
      headline: headline.trim(),
      main: main.trim(),
      category_id,
      status: status === "published" ? "published" : "draft",
      cover_image: coverOk(cover_image) ? cover_image : {},
    },
  });

  if (result.count === 0) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  revalidateTag("articles", "max");
  return NextResponse.json({ ok: true });
}

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const author = await getAuthor();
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
