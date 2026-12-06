import { readFile } from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const imageTypes: Record<string, string> = { png: "image/png", jpg: "image/jpeg", webp: "image/webp" };

export async function GET(_request: Request, { params }: { params: Promise<{ filename: string }> }) {
  const { filename } = await params;
  if (!/^[a-f0-9-]{36}\.(png|jpg|webp)$/i.test(filename)) {
    return NextResponse.json({ message: "Logo introuvable." }, { status: 404 });
  }

  try {
    const image = await readFile(path.join(process.cwd(), "public", "uploads", filename));
    return new Response(image, {
      headers: {
        "Content-Type": imageTypes[filename.split(".").at(-1)!.toLowerCase()]!,
        "Content-Length": String(image.byteLength),
        "Cache-Control": "public, max-age=31536000, immutable",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return NextResponse.json({ message: "Logo introuvable." }, { status: 404 });
  }
}
