import { NextRequest, NextResponse } from "next/server";

const API_URL = (
  process.env.API_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  "http://localhost:8000"
).replace(/\/+$/, "");

async function isSessionValid(sessionCookie: string | undefined): Promise<boolean> {
  if (!sessionCookie) return false;
  try {
    const res = await fetch(`${API_URL}/auth/me`, {
      headers: { cookie: `session=${sessionCookie}` },
      cache: "no-store",
    });
    return res.ok;
  } catch {
    return false;
  }
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const sessionCookie = request.cookies.get("session")?.value;
  const authenticated = await isSessionValid(sessionCookie);

  if (pathname === "/login") {
    if (authenticated) {
      return NextResponse.redirect(new URL("/", request.url));
    }
    return NextResponse.next();
  }

  if (!authenticated) {
    const response = NextResponse.redirect(new URL("/login", request.url));
    if (sessionCookie) {
      response.cookies.delete("session");
    }
    return response;
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|.*\\..*).*)"],
};
