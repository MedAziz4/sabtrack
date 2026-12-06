import { PrismaClient } from "@prisma/client";

declare global {
  // eslint-disable-next-line no-var
  var __subtrackPrisma: PrismaClient | undefined;
}

export const prisma =
  global.__subtrackPrisma ??
  (global.__subtrackPrisma = new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["query", "warn"] : ["error"],
  }));

export default prisma;
