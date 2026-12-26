import type { Metadata } from "next";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import "./globals.css";

const description = "Explore video editing, motion design, and VFX work by Rohit Yadav, a visual artist based in Pune, India.";

export const metadata: Metadata = {
  title: "Rohit Yadav | Video Editor & Visual Artist",
  description,
  openGraph: {
    title: "Rohit Yadav | Video Editor & Visual Artist",
    description,
    type: "website",
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${GeistSans.variable} ${GeistMono.variable}`}>
      <body>{children}</body>
    </html>
  );
}
