import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { TRPCProvider } from "@/lib/trpc";
import { SupabaseProvider } from "@/lib/supabase-provider";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: "Bookmark Manager - Organize Your Web",
  description: "A powerful bookmark manager with AI-powered features",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${inter.variable} font-sans antialiased`}>
        <SupabaseProvider>
          <TRPCProvider>{children}</TRPCProvider>
        </SupabaseProvider>
      </body>
    </html>
  );
}
