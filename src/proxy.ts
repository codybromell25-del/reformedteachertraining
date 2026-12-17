import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";

/**
 * Quick gate in front of the admin area. Every admin page and action
 * also checks the database itself (src/lib/admin.ts), so this is the
 * first lock, not the only one.
 */
export default auth((req) => {
  const { pathname } = req.nextUrl;
  const signedIn = !!req.auth?.user;

  if (pathname.startsWith("/admin") && !signedIn) {
    return NextResponse.redirect(new URL("/login", req.url));
  }
  if (pathname === "/login" && signedIn) {
    return NextResponse.redirect(new URL("/admin", req.url));
  }
  return NextResponse.next();
});

export const config = { matcher: ["/admin/:path*", "/login"] };
