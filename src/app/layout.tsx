import type { Metadata } from "next";
import { Geist, Geist_Mono, Nunito, Homemade_Apple, Nanum_Pen_Script } from "next/font/google";
import "./globals.css";
import { getLocale } from "@/i18n/server";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

// Florist look: friendly sans for UI, two handwriting faces for tags and cards.
const nunito = Nunito({ variable: "--font-vf-sans", subsets: ["latin"], weight: ["600", "700", "800"] });
const apple = Homemade_Apple({ variable: "--font-vf-tag", subsets: ["latin"], weight: "400" });
const pen = Nanum_Pen_Script({ variable: "--font-vf-pen", subsets: ["latin"], weight: "400" });

// Absolute base for link-preview images. Vercel sets VERCEL_PROJECT_PRODUCTION_URL.
const siteUrl = process.env.SITE_URL
  ?? (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000");

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "Virtual Flowers",
  description: "Arrange a digital bouquet and send it as a link. Free, no sign-up.",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang={await getLocale()}>
      <body
        className={`${geistSans.variable} ${geistMono.variable} ${nunito.variable} ${apple.variable} ${pen.variable} antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
