
import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "NEXA SEMINARY | Les séminaires de NEXA Academy",
    template: "%s | NEXA SEMINARY",
  },
  description:
    "La plateforme officielle des séminaires de NEXA Academy. Apprendre, développer ses compétences, entreprendre et réussir.",
  applicationName: "NEXA SEMINARY",
  keywords: [
    "NEXA SEMINARY",
    "NEXA Academy",
    "séminaires",
    "formation",
    "entrepreneuriat",
    "compétences",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="fr"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
