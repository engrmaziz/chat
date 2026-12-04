import { auth } from "@/auth";
import { NextResponse } from "next/server";

export default auth((req) => {
  const { pathname } = req.nextUrl;
  const isLogin = pathname.startsWith("/login");
  const isAuthApi = pathname.startsWith("/api/auth");

  if (isAuthApi) return NextResponse.next();

  if (!req.auth && !isLogin) {
    const login = new URL("/login", req.nextUrl);
    login.searchParams.set("from", pathname);
    return NextResponse.redirect(login);
  }

  if (req.auth && isLogin) {
    return NextResponse.redirect(new URL("/", req.nextUrl));
  }

  return NextResponse.next();
});

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|icon.png|mak-dark.webp|mak-light.webp).*)"],
};
