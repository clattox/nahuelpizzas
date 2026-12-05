import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  // Keystatic (modo GitHub) redirige el panel a 127.0.0.1 en desarrollo; Next lo
  // bloquea por defecto y la página queda en blanco. Solo afecta a `npm run dev`.
  allowedDevOrigins: ["127.0.0.1"],
  cacheComponents: true,
  // La carta se lee de src/content en tiempo de ejecución (Keystatic reader):
  // se incluyen esos archivos en el servidor para que la página, al regenerarse, conserve los datos.
  outputFileTracingIncludes: {
    "/": ["./src/content/**/*", "./keystatic.config.ts"],
  },
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
          { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
        ],
      },
    ];
  },
};

export default nextConfig;
