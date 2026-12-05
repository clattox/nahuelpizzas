import type { Metadata, Viewport } from "next";
import { Anton, Inter, Kaushan_Script, Playfair_Display } from "next/font/google";
import "./globals.css";

const sans = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

const display = Playfair_Display({
  weight: ["600", "700", "800"],
  subsets: ["latin"],
  variable: "--font-playfair",
});

const brush = Kaushan_Script({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-brush-src",
});

const impacto = Anton({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-impacto-src",
});

export const metadata: Metadata = {
  title: "Nahuel Pizzas | Pizzería artesanal en Cañete",
  description:
    "Pizzas a la piedra con masa casera, salsa pomodoro y mozzarella en Cañete. Revisa la carta de pizzas, completos, papas fritas y bebidas. La calidad no se transa, desde 2017.",
  openGraph: {
    title: "Nahuel Pizzas | Pizzería artesanal en Cañete",
    description:
      "Pizzas a la piedra, como deben ser. Carta de pizzas, completos, papas y bebidas.",
    locale: "es_CL",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#171310",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es" className={`${sans.variable} ${display.variable} ${brush.variable} ${impacto.variable}`}>
      <body>
        <noscript>
          <style>{`.reveal{opacity:1!important;transform:none!important}`}</style>
        </noscript>
        {children}
      </body>
    </html>
  );
}
