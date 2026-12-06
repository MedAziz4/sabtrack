import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getToken } from "next-auth/jwt";

export async function middleware(request: NextRequest) {
  const token = await getToken({ req: request, secret: process.env.AUTH_SECRET });
  const { pathname } = request.nextUrl;

  // ─── Admin routes ──────────────────────────
  if (pathname.startsWith("/admin")) {
    if (!token) return NextResponse.redirect(new URL(`/login?callbackUrl=${encodeURIComponent(pathname)}`, request.url));
    if (!["ADMIN", "SUPER_ADMIN", "SUPPORT"].includes(token.role as string)) {
      return NextResponse.redirect(new URL("/app/dashboard", request.url));
    }
    const requestHeaders = new Headers(request.headers);
    requestHeaders.set("x-subtrack-pathname", pathname);
    return NextResponse.next({ request: { headers: requestHeaders } });
  }

  // ─── Client routes ─────────────────────────
  if (pathname.startsWith("/app")) {
    if (!token) return NextResponse.redirect(new URL(`/login?callbackUrl=${encodeURIComponent(pathname)}`, request.url));
    if (token.role !== "CLIENT") {
      return NextResponse.redirect(new URL("/admin/dashboard", request.url));
    }
    return NextResponse.next();
  }

  // ─── API routes ────────────────────────────
  if (pathname.startsWith("/api/auth")) {
    return NextResponse.next();
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/app/:path*", "/admin/:path*", "/api/:path*"],
};
