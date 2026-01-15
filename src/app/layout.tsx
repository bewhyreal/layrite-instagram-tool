import type { Metadata } from "next";
import { Inter, Bebas_Neue } from "next/font/google";
import "./globals.css";

// Ana metin fontu - modern ve okunabilir
const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

// Başlık fontu - vintage berber tarzı
const bebasNeue = Bebas_Neue({
  variable: "--font-bebas",
  weight: "400",
  subsets: ["latin"],
});

// Sayfa meta bilgileri
export const metadata: Metadata = {
  title: "Layrite Türkiye | Instagram Otomasyon Aracı",
  description: "Layrite ürünlerini kolayca Instagram'da paylaşın. Ürün bilgilerini Türkçe'ye çevirin ve profesyonel postlar oluşturun.",
  keywords: "layrite, türkiye, instagram, otomasyon, pomade, saç stili",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="tr">
      <body
        className={`${inter.variable} ${bebasNeue.variable} antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
