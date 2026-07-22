import type { Metadata, Viewport } from "next";
import { Outfit, DM_Mono } from "next/font/google";
import "./globals.css";

const outfit = Outfit({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["200", "300", "400", "500", "600"],
  display: "swap",
});

const dmMono = DM_Mono({
  variable: "--font-body",
  subsets: ["latin"],
  weight: ["300", "400", "500"],
  style: ["normal", "italic"],
  display: "swap",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#050505",
};

export const metadata: Metadata = {
  title: "INSTER STALL — An Interactive Space Exhibition",
  description:
    "A cinematic digital art exhibition. Step into the void. Witness humanity at the edge of the known universe.",
  openGraph: {
    title: "INSTER STALL — Exhibition 01",
    description: "An interactive space exhibition — witness humanity at the edge of the known universe.",
    type: "website",
    images: [{ url: "/starsite.jpeg", width: 1200, height: 630 }],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${outfit.variable} ${dmMono.variable}`}
    >
      <body>{children}</body>
    </html>
  );
}

