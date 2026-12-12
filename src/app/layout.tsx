import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";

// Mona Sans (SIL Open Font License), self-hosted so the site needs no font service
const mona = localFont({
  variable: "--font-mona",
  display: "swap",
  src: [
    { path: "./fonts/mona-sans-latin-wght-normal.woff2", weight: "200 900", style: "normal" },
    { path: "./fonts/mona-sans-latin-wght-italic.woff2", weight: "200 900", style: "italic" },
  ],
});

export const metadata: Metadata = {
  title: "Mizaj — Customised attire for weddings and celebrations",
  description: "Made-to-measure wedding suits, tuxedos, sherwanis and bandhgalas. Try on every look in the Fitting Room and book a fitting.",
};
export const viewport: Viewport = { themeColor: "#0b0c10", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={mona.variable}>
      <body>{children}</body>
    </html>
  );
}
