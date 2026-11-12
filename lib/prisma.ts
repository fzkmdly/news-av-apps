import { PrismaClient } from "../app/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";

const globalInPrisma = globalThis as unknown as { prisma: PrismaClient }

const pool = new Pool({ connectionString: process.env.DATABASE_URL })
const adapter = new PrismaPg(pool)

export const prisma = globalInPrisma.prisma || new PrismaClient({ adapter })

if(process.env.NODE_ENV !== 'production') globalInPrisma.prisma = prisma