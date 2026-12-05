import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// El panel de edición (/keystatic) solo se abre en producción cuando Keystatic
// ya está configurado con su GitHub App (variable KEYSTATIC_SECRET). Mientras
// no lo esté, responde 404 para que no quede expuesto a medio configurar.
// Con la configuración lista, el acceso lo controla el login de GitHub
// (solo quienes tengan permiso de escritura en el repositorio).
export function proxy(_request: NextRequest) {
  if (process.env.NODE_ENV === "production" && !process.env.KEYSTATIC_SECRET) {
    return new NextResponse("Not found", { status: 404 });
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/keystatic/:path*", "/api/keystatic/:path*"],
};
