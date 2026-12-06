import { execSync } from "node:child_process";

if (process.env.VERCEL_ENV === "production") {
  console.log("Applying production Prisma migrations...");
  execSync("npx prisma migrate deploy", { stdio: "inherit" });
}

execSync("npm run build", { stdio: "inherit" });
