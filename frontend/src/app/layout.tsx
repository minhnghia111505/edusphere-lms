import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Providers } from "@/providers/Providers";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

export const metadata: Metadata = {
  title: {
    default: "EduSphere — Learn Without Limits",
    template: "%s | EduSphere",
  },
  description:
    "EduSphere is a modern learning management system offering high-quality courses, interactive quizzes, and AI-powered assistance.",
  keywords: ["LMS", "online learning", "courses", "education", "EduSphere"],
  authors: [{ name: "EduSphere Team" }],
  creator: "EduSphere",
  openGraph: {
    type: "website",
    locale: "en_US",
    url: process.env.NEXT_PUBLIC_APP_URL,
    siteName: "EduSphere",
    title: "EduSphere — Learn Without Limits",
    description: "Modern learning management system with AI-powered features.",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.variable} font-sans`}>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
