import { getAuthor } from "@/lib/auth-server";
import { prisma } from "@/lib/prisma";
import { NextRequest, NextResponse } from "next/server";
import { adminAuth } from "../firebase/firebase-admin";
import { revalidateTag } from "next/cache";
import { del } from "@vercel/blob";

export async function POST(req: NextRequest) {
  const { fullname, email, bio } = await req.json();

  if (!fullname || !email || !bio)
      return NextResponse.json({ error: "Missing Field" }, {status: 500});

  console.log("Creating...");

  try {
    await prisma.authors.create({
      data: {
        name: fullname,
        email: email,
        bio: bio,
      },
    });
    return NextResponse.json({ ok: true }, { status: 201 });
  } catch (error) {
    console.error("DB error:", error);
    return NextResponse.json({ error: "Failed to save" }, { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  const user = await getAuthor()

  if (!user) return NextResponse.json({ error: "Unauthorized User" });

  return NextResponse.json({user})
}

export async function PUT(req: NextRequest) {
  const { fullname, bio } = await req.json();
  const authorUser = await getAuthor();

  if (!authorUser)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  if (!fullname || !bio)
    return NextResponse.json({ error: "Missing fields" });

  console.log("Editing...")

  try {
    await prisma.authors.update({
      where: { id: authorUser?.id },
      data: {
        name: fullname,
        bio: bio
      }
    })
    return NextResponse.json({ ok: true })
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Failed to update" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  const idToken = await req.headers.get("Authorization")?.replace("Bearer ", "");

  if (!idToken) { 
    return NextResponse.json({ error: "Unauthorized Token" }, {status: 401})
  }

  let decoded;
  try {
    decoded = await adminAuth.verifyIdToken(idToken, true);
  } catch (error) {
    return NextResponse.json({ error: "Unauthorized Session Token" }, { status: 401 });
  }

    if (Date.now() / 1000 - decoded.auth_time > 5 * 60) {
      return NextResponse.json(
        { error: "recent-login-required" },
        { status: 401 },
      );
    }

  try {
    const author = decoded.email
      ? await prisma.authors.findUnique({
          where: { email: decoded.email },
          select: { id: true },
        })
      : null;

    if (author) {
      const covers = await prisma.articles.findMany({
        where: { author_id: author.id, cover_image: { not: null } },
        select: { cover_image: true },
      });

      await prisma.$transaction([
        prisma.articles.deleteMany({ where: { author_id: author.id } }),
        prisma.authors.delete({ where: { id: author.id } }),
      ]);

      await del(covers.map((c) => c.cover_image!)).catch(() => {});
      revalidateTag("articles", "max");
    }

    await adminAuth.deleteUser(decoded.uid);
  } catch (error) {
    console.error("Account deletion failed:", error);
    return NextResponse.json(
      { error: "Could not delete account" },
      { status: 500 },
    );
  }

  return NextResponse.json({ ok: true });
}