import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function GET(req: Request) {
    const user = await prisma.authors.findMany()

    return NextResponse.json(user)
}