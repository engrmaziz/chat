import { auth } from "@/auth";
import { NextResponse } from "next/server";

export default auth((req) => {
  const { pathname } = req.nextUrl;
  const isLogin = pathname.startsWith("/login");
  const isAuthApi = pathname.startsWith("/api/auth");

  if (isAuthApi) return NextResponse.next();

  const email = req.auth?.user?.email?.toLowerCase();

  if (!email && !isLogin) {
    const login = new URL("/login", req.nextUrl);
    login.searchParams.set("from", pathname);
    return NextResponse.redirect(login);
  }

  if (email && isLogin) {
    return NextResponse.redirect(new URL("/", req.nextUrl));
  }

  return NextResponse.next();
});

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|apple-touch-icon.png|icon.*\\.png|mak-.*\\.webp|images/).*)",
  ],
};
