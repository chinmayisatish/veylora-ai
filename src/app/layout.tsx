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
  title: "Veylora AI — Intelligent Protection. Beyond Detection.",
  description:
    "Dark luxury AI cybersecurity command centre. Detect phishing, scams, and malicious URLs before you act.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${spaceGrotesk.variable}`}>
      <body className="min-h-screen antialiased selection:bg-[#E11D3F] selection:text-[#F5F0F1]">
        {children}
      </body>
    </html>
  );
}
