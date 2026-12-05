import type { Metadata, Viewport } from "next";
import { Anton, Inter, Playfair_Display } from "next/font/google";
import localFont from "next/font/local";
import BannerCookies from "@/components/BannerCookies";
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

// Yellowtail (Astigmatic, licencia Apache 2.0), alojada localmente.
const brush = localFont({
  src: "../fonts/Yellowtail-Regular.ttf",
  weight: "400",
  display: "swap",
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
    "Pizzas cañetinas, con masa casera, productos locales y hechas con amor, en Cañete. Revisa la carta de pizzas, completos, papas fritas y bebidas. La calidad no se transa, desde 2017.",
  openGraph: {
    title: "Nahuel Pizzas | Pizzería artesanal en Cañete",
    description:
      "Pizzas cañetinas, con masa casera y hechas con amor. Carta de pizzas, completos, papas y bebidas.",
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
        <BannerCookies />
      </body>
    </html>
  );
}
