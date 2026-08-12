import { PrismaClient } from "@prisma/client";

/**
 * Singleton Prisma client. Next.js hot-reloads modules in dev, which
 * would otherwise spawn a new PrismaClient (and DB connection) per
 * reload — cache it on globalThis to avoid exhausting connections.
 */
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const prisma = globalForPrisma.prisma ?? new PrismaClient();

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
