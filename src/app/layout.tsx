import type { Metadata } from "next";
import "./globals.css";
import { TRPCProvider } from "@/lib/trpc";
import { SupabaseProvider } from "@/lib/supabase-provider";
import { Toaster } from "@/components/ui/sonner";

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
      <body className="font-sans antialiased">
        <SupabaseProvider>
          <TRPCProvider>{children}</TRPCProvider>
        </SupabaseProvider>
        <Toaster />
      </body>
    </html>
  );
}
