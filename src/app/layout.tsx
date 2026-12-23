import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, IBM_Plex_Mono, Instrument_Sans } from "next/font/google";
import "./globals.css";

const display = Bricolage_Grotesque({
  variable: "--font-display",
  subsets: ["latin"],
  axes: ["opsz"],
});

const body = Instrument_Sans({
  variable: "--font-body",
  subsets: ["latin"],
});

const mono = IBM_Plex_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  weight: ["400", "500"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://www.intellacreations.com"),
  title: "Intella Creations",
  description:
    "Intella Creations is a creative and technology studio in Sri Lanka. Photography, videography, social media, AI content, web and software.",
  openGraph: {
    title: "Intella Creations",
    description: "Create. Grow. Build. A creative and technology studio in Sri Lanka.",
    images: ["/assets/video/ayu-poster.jpg"],
  },
};

export const viewport: Viewport = {
  themeColor: "#040A1F",
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" data-scroll-behavior="smooth" className={`${display.variable} ${body.variable} ${mono.variable}`}>
      <body>{children}</body>
    </html>
  );
}
