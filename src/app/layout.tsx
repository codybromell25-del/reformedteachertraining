import type { Metadata, Viewport } from "next";
import { League_Spartan, Sanchez } from "next/font/google";
import "./globals.css";

const league = League_Spartan({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-league",
  display: "swap",
});

const sanchez = Sanchez({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-sanchez",
  display: "swap",
});

const description =
  "Pilates teacher training from Reformed in Enniskillen. On the mat, on the reformer, or both. First intake spring 2027.";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.SITE_URL ?? "http://localhost:3010"),
  title: { default: "Reformed Teacher Training", template: "%s · Reformed Teacher Training" },
  description,
  openGraph: {
    type: "website",
    locale: "en_GB",
    siteName: "Reformed Teacher Training",
    title: "Reformed Teacher Training",
    description,
    images: [{ url: "/photos/lunge.jpg", width: 1066, height: 1600 }],
  },
};

export const viewport: Viewport = { themeColor: "#f3f0eb" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-GB" className={`${league.variable} ${sanchez.variable} scroll-smooth`}>
      <body className="min-h-svh antialiased">{children}</body>
    </html>
  );
}
