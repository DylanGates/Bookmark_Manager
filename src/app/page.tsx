"use client";

import { Sidebar, MobileMenuButton } from "@/components/sidebar";
import { SearchBar } from "@/components/search-bar";
import { AddBookmarkButton } from "@/components/add-bookmark-button";
import { BookmarkGrid } from "@/components/bookmark-grid";
import { ArrowDownUp } from "lucide-react";
import Image from "next/image";
import { useState, useEffect } from "react";
import { createClient } from "@/utils/supabase/client";
import { redirect } from "next/navigation";
import type { User } from "@supabase/supabase-js";

export default function Home() {
  const [user, setUser] = useState<User | null>(null);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    const supabase = createClient();
    
    supabase.auth.getUser().then(({ data }) => {
      if (data.user) {
        setUser(data.user);
      }
    });
  }, []);

  if (!user) {
    return null; // or loading state
  }

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar isOpen={isMobileMenuOpen} onToggle={setIsMobileMenuOpen} />

      <main className="flex-1 lg:ml-0">
        {/* Header */}
        <header className="border-b border-gray-200 bg-white px-6 py-4">
          <div className="flex items-center justify-between gap-4">
            {/* Left side: Mobile menu + Search */}
            <div className="flex flex-1 items-center gap-3 lg:max-w-md">
              <MobileMenuButton 
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} 
                isOpen={isMobileMenuOpen}
              />
              <div className="flex-1">
                <SearchBar />
              </div>
            </div>

            {/* Right side buttons */}
            <div className="flex items-center gap-3">
              <AddBookmarkButton />

              {/* User avatar */}
              <button className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-full bg-gray-200">
                {user.user_metadata?.avatar_url ? (
                  <Image
                    src={user.user_metadata.avatar_url}
                    alt={user.user_metadata?.full_name || "User"}
                    width={40}
                    height={40}
                  />
                ) : (
                  <span className="text-sm font-semibold text-gray-600">
                    {user.email?.[0]?.toUpperCase() || "U"}
                  </span>
                )}
              </button>
            </div>
          </div>
        </header>

        {/* Content */}
        <div className="p-6">
          {/* Page title and sort */}
          <div className="mb-6 flex items-center justify-between">
            <h1 className="text-2xl font-semibold text-gray-900">
              All bookmarks
            </h1>

            <button className="flex items-center gap-2 rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50">
              <ArrowDownUp className="h-4 w-4" />
              Sort by
            </button>
          </div>

          {/* Bookmarks grid */}
          <BookmarkGrid />
        </div>
      </main>
    </div>
  );
}
