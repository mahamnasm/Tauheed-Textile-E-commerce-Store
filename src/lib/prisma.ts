import { PrismaClient } from "@prisma/client";

// SECURITY: never hardcode database credentials. DATABASE_URL must be provided
// through environment variables (Vercel project settings / local .env).
const databaseUrl = process.env.DATABASE_URL;

const globalForPrisma = global as unknown as { prisma: PrismaClient };

export const prisma =
  globalForPrisma.prisma ||
  new PrismaClient({
    ...(databaseUrl ? { datasources: { db: { url: databaseUrl } } } : {}),
    log: ["error"],
  });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}

export function isDatabaseConfigured(): boolean {
  return Boolean(databaseUrl);
}
