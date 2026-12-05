import type { Metadata } from "next";
import { Inter, Space_Grotesk } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-display",
});

export const metadata: Metadata = {
  title: "Veylora AI — Digital Scam & Phishing Intelligence",
  description:
    "Enterprise-grade AI scam detection for everyday users. Verify suspicious SMS, WhatsApp messages, emails, and links in plain English before you act.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${spaceGrotesk.variable}`}>
      <body className="min-h-screen antialiased selection:bg-[#DC143C] selection:text-[#FFFAFB]">
        {children}
      </body>
    </html>
  );
}
