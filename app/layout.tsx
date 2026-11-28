import type { Metadata } from "next";
import { Abril_Fatface, Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

// Free, high-contrast display serif — closest Google Font to Begild
const displaySerif = Abril_Fatface({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-display-serif",
});

export const metadata: Metadata = {
  title: "Paperwave — AI Greeting Cards",
  description: "Create beautiful personalized greeting cards with AI",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${inter.variable} ${displaySerif.variable}`}>
      <body className="font-sans">{children}</body>
    </html>
  );
}
