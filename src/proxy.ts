import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// Keystatic usa almacenamiento local: el panel de edición solo se usa en
// desarrollo (npm run dev). En producción se responde 404 para que no quede
// expuesto al público.
export function proxy(_request: NextRequest) {
  if (process.env.NODE_ENV === "production") {
    return new NextResponse("Not found", { status: 404 });
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/keystatic/:path*", "/api/keystatic/:path*"],
};
