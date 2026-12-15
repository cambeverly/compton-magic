import type { Metadata } from "next";
import { Fragment_Mono, Instrument_Sans } from "next/font/google";
import localFont from "next/font/local";
import "./globals.css";
import { TransitionProvider } from "@/components/TransitionProvider";
import { GlassNav } from "@/components/GlassNav";
import { UniverseDrawer } from "@/components/UniverseDrawer";
import { AmbientDust } from "@/components/AmbientDust";
import { PageTexture } from "@/components/PageTexture";
import { Footer } from "@/components/Footer";
import { MagicCursor } from "@/components/MagicCursor";
import { SitePreloader } from "@/components/SitePreloader";

const display = localFont({
  src: "../fonts/ArchivoY7Black125.ttf",
  variable: "--font-display-face",
  display: "swap",
});

const instrument = Instrument_Sans({
  subsets: ["latin"],
  variable: "--font-instrument",
  display: "swap",
});

const fragment = Fragment_Mono({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-fragment",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Compton Magic — A Brotherhood That Lasts Forever (Est. 1993)",
  description:
    "The official digital home of Compton Magic — over three decades of elite grassroots basketball, Magic Boyz Academy, NBA & Division I alumni, and community legacy.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${display.variable} ${instrument.variable} ${fragment.variable}`}
    >
      <body className="min-h-screen bg-[#0c0c0b] text-[#ede8dd] antialiased">
        <TransitionProvider>
          <SitePreloader />
          <PageTexture />
          <AmbientDust />
          {/* Subtle cinema film grain */}
          <div
            aria-hidden="true"
            className="pointer-events-none fixed inset-0 z-[4] opacity-[0.045] film-grain"
          />
          <GlassNav />
          <UniverseDrawer />
          <MagicCursor />
          <main className="relative z-10 min-h-screen">{children}</main>
          <Footer />
        </TransitionProvider>
      </body>
    </html>
  );
}
