import { NextRequest, NextResponse } from "next/server";

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Verificar si es una ruta protegida
  if (pathname.startsWith("/dashboard")) {
    const session = request.cookies.get("anforama_session");

    if (!session) {
      // Redirigir a login si no hay sesión
      return NextResponse.redirect(new URL("/login", request.url));
    }
  }

  // Redirigir de login al dashboard si ya hay sesión
  if (pathname === "/login") {
    const session = request.cookies.get("anforama_session");

    if (session) {
      return NextResponse.redirect(new URL("/dashboard", request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/login"],
};
