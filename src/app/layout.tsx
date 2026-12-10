import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Space_Grotesk } from "next/font/google";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});

export const metadata: Metadata = {
  title: "INAAN — Illustration & Art Commission",
  description:
    "Official commission showcase, interactive pricelist, live queue tracker, and booking portal for Inaan.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className={`${plusJakarta.variable} ${spaceGrotesk.variable}`}>
      <body className="min-h-screen antialiased selection:bg-[#800000] selection:text-white">
        {children}
      </body>
    </html>
  );
}

