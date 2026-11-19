import { adminAuth } from "@/app/api/firebase/firebase-admin";
import { prisma } from "./prisma";

export async function getAuthor(req: Request) {
  const token = req.headers.get("Authorization")?.replace("Bearer ", "");
  if (!token) {
    console.error("AUTH: no token in header");
    return null;
  }

  let decoded;
  try {
    decoded = await adminAuth.verifyIdToken(token);
  } catch (err) {
    console.error("AUTH: token verify failed:", err);
    return null;
  }

  console.log("AUTH: firebase email =", decoded.email);

  const author = await prisma.authors.findUnique({
    where: { email: decoded.email! },
  });
  if (!author) console.error("AUTH: no authors row for", decoded.email);
  return author;
}