import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: "Veylora AI — See Through the Deception",
  description:
    "Your AI-powered shield against digital scams. Check suspicious SMS, WhatsApp messages, emails, and website links before you act.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="min-h-screen antialiased selection:bg-rose-600 selection:text-white">
        {children}
      </body>
    </html>
  );
}
