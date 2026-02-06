import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "tCubed - AI-Powered Study Companion",
  description: "Your intelligent study buddy for mathematics and beyond. Powered by Google Gemini AI with interactive whiteboard, animated visualizations, and personalized learning.",
  keywords: ["education", "AI tutor", "mathematics", "study app", "Gemini AI", "learning platform"],
  authors: [{ name: "tCubed Team" }],
  openGraph: {
    title: "tCubed - AI-Powered Study Companion",
    description: "Your intelligent study buddy for mathematics and beyond.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="icon" href="/favicon.ico" />
        <meta name="theme-color" content="#6366f1" />
        <meta name="color-scheme" content="light dark" />
      </head>
      <body className={`${inter.variable} font-sans antialiased`} suppressHydrationWarning>
        {children}
      </body>
    </html>
  );
}
