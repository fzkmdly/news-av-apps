import { getAuthor } from "@/lib/auth-server";
import { prisma } from "@/lib/prisma";
import { error } from "next/dist/build/output/log";
import { NextRequest, NextResponse } from "next/server";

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
  const user = await getAuthor(req)

  if (!user) return NextResponse.json({ error: "Unauthorized User" });

  return NextResponse.json({user})
}

export async function PUT(req: NextRequest) {
  const { fullname, bio } = await req.json();
  const authorUser = await getAuthor(req);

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