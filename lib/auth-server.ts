// lib/auth-server.ts
import { getSession } from "./session-verifier";
import { prisma } from "./prisma";

export async function getAuthor() {
  const session = await getSession();
  if (!session?.email) return null;

  const author = await prisma.authors.findUnique({
    where: { email: session.email },
  });
  if (!author) console.error("AUTH: no authors row for", session.email);

  return author;
}
