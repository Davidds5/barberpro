import { NextRequest, NextResponse } from "next/server";
import { jwtVerify } from "jose";

const SECRET_KEY = process.env.JWT_SECRET || "segredo-super-seguro-barbeiro-2026";
const encodedKey = new TextEncoder().encode(SECRET_KEY);
const AUTH_COOKIE_NAME = "barber_session";

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get(AUTH_COOKIE_NAME)?.value;

  let isValid = false;
  if (token) {
    try {
      await jwtVerify(token, encodedKey, { algorithms: ["HS256"] });
      isValid = true;
    } catch {
      isValid = false;
    }
  }

  // Se estiver na tela de login, permitir acesso direto para autenticação sem loops
  if (pathname === "/admin/login") {
    return NextResponse.next();
  }

  // Proteger todas as rotas /admin e /api/admin
  const isProtectedAdminPage = pathname.startsWith("/admin");
  const isProtectedAdminApi = pathname.startsWith("/api/admin");

  if (isProtectedAdminPage || isProtectedAdminApi) {
    if (!isValid) {
      if (isProtectedAdminApi) {
        const res = NextResponse.json({ error: "Não autorizado" }, { status: 401 });
        res.cookies.delete(AUTH_COOKIE_NAME);
        return res;
      }
      const loginUrl = new URL("/admin/login", request.url);
      loginUrl.searchParams.set("from", pathname);
      const res = NextResponse.redirect(loginUrl);
      res.cookies.delete(AUTH_COOKIE_NAME);
      return res;
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*", "/api/admin/:path*"],
};
