"use client";

import { Sidebar, MobileMenuButton } from "@/components/sidebar";
import { SearchBar } from "@/components/search-bar";
import { AddBookmarkButton } from "@/components/add-bookmark-button";
import { BookmarkGrid } from "@/components/bookmark-grid";
import { SortDropdown } from "@/components/sort-dropdown";
import { UserMenu } from "@/components/user-menu";
import Image from "next/image";
import { useState, useEffect } from "react";
import { createClient } from "@/utils/supabase/client";
import { redirect } from "next/navigation";
import type { User } from "@supabase/supabase-js";

export default function Home() {
  const [user, setUser] = useState<User | null>(null);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [sortBy, setSortBy] = useState("createdAt_desc");
  const [searchQuery, setSearchQuery] = useState("");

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
                <SearchBar onSearch={setSearchQuery} />
              </div>
            </div>

            {/* Right side buttons */}
            <div className="flex items-center gap-3">
              <AddBookmarkButton />

              {/* User menu */}
              <UserMenu user={user} />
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

            <SortDropdown value={sortBy} onValueChange={setSortBy} />
          </div>

          {/* Bookmarks grid */}
          <BookmarkGrid sortBy={sortBy} search={searchQuery} />
        </div>
      </main>
    </div>
  );
}
