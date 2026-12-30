import type { Metadata, Viewport } from "next";
import { Inter, Manrope } from "next/font/google";
import type { ReactNode } from "react";
import { Providers } from "@/components/Providers";
import "./globals.css";

const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-manrope",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const siteUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Orbit CRM — Sales CRM & Lead Management",
    template: "%s · Orbit CRM",
  },
  description:
    "Orbit CRM is a modern sales CRM and lead management workspace for marketing agencies and sales teams — pipeline, leads, contacts, follow-ups and revenue analytics in one place.",
  applicationName: "Orbit CRM",
  keywords: ["CRM", "lead management", "sales pipeline", "agency CRM", "marketing agency", "Kanban pipeline"],
  authors: [{ name: "Muhammed TP", url: "https://github.com/muhammed428" }],
  openGraph: {
    type: "website",
    locale: "en_IN",
    siteName: "Orbit CRM",
    title: "Orbit CRM — Relationships in motion",
    description:
      "A premium sales CRM & lead management demo for modern agencies. Track leads, contacts, deals and follow-ups with live revenue analytics.",
    url: siteUrl,
  },
  twitter: {
    card: "summary_large_image",
    title: "Orbit CRM — Sales CRM & Lead Management",
    description:
      "Track leads, contacts, deals and follow-ups with live revenue analytics. Built with Next.js, Redux Toolkit and Tailwind CSS.",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#14131A",
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en" className={`${manrope.variable} ${inter.variable}`}>
      <body className="min-h-screen bg-paper font-sans text-ink antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
