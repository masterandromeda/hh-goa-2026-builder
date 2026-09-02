import type { Metadata } from "next";
import { Orbitron, Space_Grotesk, Share_Tech_Mono } from "next/font/google";
import "./globals.css";

const orbitron = Orbitron({
  variable: "--font-orbitron",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800", "900"],
  display: "swap",
});

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const shareTechMono = Share_Tech_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  weight: ["400"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "HH GOA 2026 — Builder Identity",
  description:
    "Verified Builder Identity for AI × Crypto Innovators. Create your official Hacker House Goa 2026 passport.",
  openGraph: {
    title: "HH GOA 2026 — Builder Identity",
    description: "247 Builders. AI × Crypto. One House. Infinite Possibilities.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${orbitron.variable} ${spaceGrotesk.variable} ${shareTechMono.variable}`}>
        {children}
      </body>
    </html>
  );
}
