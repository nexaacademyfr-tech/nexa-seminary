
import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "NEXA SEMINARY | Les séminaires de NEXA Academy",
    template: "%s | NEXA SEMINARY",
  },
  description:
    "La plateforme officielle des séminaires de NEXA Academy. Apprendre, développer ses compétences, entreprendre et réussir.",
  applicationName: "NEXA SEMINARY",
  manifest: "/manifest.webmanifest",
  keywords: [
    "NEXA SEMINARY",
    "NEXA Academy",
    "séminaires",
    "formation",
    "entrepreneuriat",
    "compétences",
  ],
  appleWebApp: {
    capable: true,
    title: "NEXA SEMINARY",
    statusBarStyle: "black-translucent",
  },
  icons: {
    icon: [
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [
      {
        url: "/icons/apple-touch-icon.png",
        sizes: "180x180",
        type: "image/png",
      },
    ],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#061B14",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr" className="h-full antialiased">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
