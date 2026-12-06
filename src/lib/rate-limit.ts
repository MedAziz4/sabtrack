import { createHash } from "node:crypto";
import { headers } from "next/headers";
import { prisma } from "@/lib/db";

export async function consumeRateLimit(scope: string, limit: number, windowSeconds: number) {
  const requestHeaders = await headers();
  const ip = requestHeaders.get("x-forwarded-for")?.split(",")[0]?.trim()
    ?? requestHeaders.get("x-real-ip")
    ?? "unknown";
  const key = createHash("sha256").update(`${scope}:${ip}`).digest("hex");
  const rows = await prisma.$queryRaw<Array<{ allowed: boolean }>>`
    INSERT INTO "RateLimitBucket" ("key", "attempts", "windowStartedAt")
    VALUES (${key}, 1, CURRENT_TIMESTAMP)
    ON CONFLICT ("key") DO UPDATE SET
      "attempts" = CASE
        WHEN "RateLimitBucket"."windowStartedAt" <= CURRENT_TIMESTAMP - (${windowSeconds} * INTERVAL '1 second') THEN 1
        ELSE "RateLimitBucket"."attempts" + 1
      END,
      "windowStartedAt" = CASE
        WHEN "RateLimitBucket"."windowStartedAt" <= CURRENT_TIMESTAMP - (${windowSeconds} * INTERVAL '1 second') THEN CURRENT_TIMESTAMP
        ELSE "RateLimitBucket"."windowStartedAt"
      END
    RETURNING ("attempts" <= ${limit}) AS allowed
  `;
  return rows[0]?.allowed ?? false;
}
