import type { Metadata } from "next";
import { Marcellus } from "next/font/google";
import Header from "@/components/Header";
import { ObraAbertaProvider } from "@/components/ObraAbertaContext";
import SmoothScroll from "@/components/SmoothScroll";
import "./globals.css";

// Fonte do site inteiro, textos e títulos (só tem o peso 400)
const sans = Marcellus({
  variable: "--font-sans",
  subsets: ["latin"],
  weight: "400",
});

export const metadata: Metadata = {
  title: "Juliana Vidal — Cerâmica",
  description: "Portfólio de obras em cerâmica de Juliana Vidal.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR" className={`${sans.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">
        <SmoothScroll />
        <ObraAbertaProvider>
          <Header />
          <main className="flex-1">{children}</main>
        </ObraAbertaProvider>
      </body>
    </html>
  );
}
