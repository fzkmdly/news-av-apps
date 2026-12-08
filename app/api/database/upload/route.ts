import { getAuthor } from "@/lib/auth-server";
import { put } from "@vercel/blob";
import { NextRequest, NextResponse } from "next/server";

const MAX_SIZE = 4 * 1024 * 1024;
const TYPES = ["image/jpeg", "image/png", "image/webp"];

export async function POST(req: NextRequest) {
  const author = await getAuthor();
  if (!author)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const form = await req.formData();
  const file = form.get("file");

  if (!(file instanceof File)) {
    return NextResponse.json({ error: "No file" }, { status: 400 });
  }
  if (!TYPES.includes(file.type)) {
    return NextResponse.json(
      { error: "Use JPG, PNG or WebP" },
      { status: 400 },
    );
  }
  if (file.size > MAX_SIZE) {
    return NextResponse.json({ error: "Max 4 MB" }, { status: 400 });
  }
  const ext = file.type.split("/")[1];
  const blob = await put(`covers/${author.id}/cover.${ext}`, file, {
    access: "public",
    addRandomSuffix: true
  });
  return NextResponse.json({ url: blob.url });
}
