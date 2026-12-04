import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const jakartaSans = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "My Micro Tools — Small Tools. Big Convenience.",
  description: "A thoughtful collection of free everyday tools. Calculate, convert, edit text, create QR codes, and process images and PDFs privately in your browser.",
  applicationName: "My Micro Tools",
  keywords: ["online tools", "calculator", "unit converter", "PDF tools", "image resizer", "word counter"],
  openGraph: {
    title: "My Micro Tools — Small Tools. Big Convenience.",
    description: "Every tool you need. One simple place.",
    type: "website",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={jakartaSans.variable}>
      <body>{children}</body>
    </html>
  );
}
