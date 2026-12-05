import type { Metadata, Viewport } from "next";
import { Kaushan_Script, Source_Serif_4 } from "next/font/google";
import "./globals.css";

const script = Kaushan_Script({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-script",
});

const serif = Source_Serif_4({
  weight: ["600", "700"],
  subsets: ["latin"],
  variable: "--font-serif",
});

export const metadata: Metadata = {
  title: "Nahuel Pizzas | Carta",
  description:
    "Carta de Nahuel Pizzas en Cañete: pizzas, completos, papas fritas y bebidas. La calidad no se transa.",
};

export const viewport: Viewport = {
  themeColor: "#111111",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es" className={`${script.variable} ${serif.variable}`}>
      <body>{children}</body>
    </html>
  );
}
