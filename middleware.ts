import { NextRequest, NextResponse } from "next/server";
import { jwtVerify } from "jose";
import { SESSION_COOKIE, sessionSecret } from "@/lib/session-shared";

type SessionRole = "STUDENT" | "ADMIN";

async function readRole(request: NextRequest): Promise<SessionRole | null> {
  const token = request.cookies.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, sessionSecret());
    return payload.role === "ADMIN" || payload.role === "STUDENT"
      ? payload.role
      : null;
  } catch {
    return null;
  }
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const role = await readRole(request);
  const isAuthPage = pathname === "/login" || pathname === "/register";

  if (isAuthPage) {
    if (role) {
      return NextResponse.redirect(
        new URL(role === "ADMIN" ? "/admin" : "/menu", request.url),
      );
    }
    return NextResponse.next();
  }

  if (!role) {
    const login = new URL("/login", request.url);
    login.searchParams.set("next", pathname);
    return NextResponse.redirect(login);
  }

  if (pathname.startsWith("/admin") && role !== "ADMIN") {
    return NextResponse.redirect(new URL("/menu", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/menu/:path*",
    "/orders/:path*",
    "/checkout/:path*",
    "/profile/:path*",
    "/admin/:path*",
    "/login",
    "/register",
  ],
};
