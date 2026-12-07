import type { Metadata } from "next";
import { Inter, Manrope } from "next/font/google";
import "./globals.css";
import { publicEnv } from "@/lib/env";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-manrope",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(publicEnv.siteUrl),
  title: {
    default: "High Score Paper — Government Jobs, Exams & Preparation Resources",
    template: "%s | High Score Paper",
  },
  description:
    "Discover verified Central, State and Union Territory government job notifications, examination profiles, detailed syllabuses, previous-year question papers, current affairs and preparation guides.",
  verification: publicEnv.gscVerification
    ? { google: publicEnv.gscVerification }
    : undefined,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${manrope.variable}`}>
      <body className="min-h-screen antialiased bg-[#f9fafb] text-[#0f172a]">
        {children}
      </body>
    </html>
  );
}
