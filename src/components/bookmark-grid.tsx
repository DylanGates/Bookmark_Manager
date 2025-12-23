"use client";

import { trpc } from "@/lib/trpc";
import { BookmarkCard } from "./bookmark-card";
import { Loader2 } from "lucide-react";

interface BookmarkGridProps {
  archived?: boolean;
  tagId?: string;
  sortBy?: string;
}

export function BookmarkGrid({ archived, tagId, sortBy }: BookmarkGridProps) {
  const { data: bookmarks, isLoading } = trpc.bookmark.getAll.useQuery({
    archived,
    tagId,
    sortBy,
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-teal-700" />
      </div>
    );
  }

  if (!bookmarks || bookmarks.length === 0) {
    return (
      <div className="py-12 text-center">
        <p className="text-gray-500">No bookmarks found</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
      {bookmarks.map((bookmark) => (
        <BookmarkCard key={bookmark.id} bookmark={bookmark} />
      ))}
    </div>
  );
}
