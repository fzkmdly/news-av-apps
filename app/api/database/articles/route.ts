import { NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getAuthor } from "@/lib/auth-server";
import { isEditor } from "@/lib/roles";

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

export async function GET(req: Request) {
  const author = await getAuthor();
  if (!author)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const [articles, categories] = await Promise.all([
    await prisma.articles.findMany({
      where: { author_id: author.id },
      orderBy: { postdate: "desc" },
      include: { categories: { select: { name: true } } },
    }),
    await prisma.categories.findMany({ orderBy: { name: "asc" } }),
  ]);

  return NextResponse.json({ articles, categories });
}

export async function POST(req: Request) {
  const author = await getAuthor();
  if (!author)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { headline, main, category_id, status, cover_image } = await req.json();

  if (!headline?.trim() || !main?.trim() || !category_id) {
    return NextResponse.json({ error: "Missing fields" }, { status: 400 });
  }

  let nextStatus: "draft" | "pending" | "published" = "draft";
  if (status === "published") {
    nextStatus = isEditor(author) ? "published" : "pending";
  }

  try {
    const article = await prisma.articles.create({
      data: {
        headline: headline.trim(),
        main: main.trim(),
        category_id,
        author_id: author.id,
        status: nextStatus,
        slug: `${slugify(headline)}-${Math.random().toString(36).slice(2, 7)}`,
        cover_image: coverOk(cover_image) ? cover_image : null
      },
    });

    revalidateTag("articles", "max"); // refresh the cached home page
    return NextResponse.json(article, { status: 201 });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Failed to create" }, { status: 400 });
  }
}