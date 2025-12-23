"use client";

import { trpc } from "@/lib/trpc";
import { BookmarkCard } from "./bookmark-card";
import { Loader2 } from "lucide-react";

interface Tag {
  id: string;
  name: string;
}

interface Bookmark {
  id: string;
  title: string;
  url: string;
  description: string | null;
  favicon: string | null;
  viewCount: number;
  lastVisited: Date | null;
  createdAt: Date;
  isArchived?: boolean;
  isPinned?: boolean;
  tags: Tag[];
}

interface BookmarkGridProps {
  archived?: boolean;
  tagId?: string;
  sortBy?: string;
}

export function BookmarkGrid({ archived, tagId, sortBy }: BookmarkGridProps) {
  const utils = trpc.useUtils();

  const { data: bookmarks, isLoading } = trpc.bookmark.getAll.useQuery({
    archived,
    tagId,
    sortBy,
  });

  // Mutations for bookmark actions
  const deleteBookmark = trpc.bookmark.delete.useMutation({
    onSuccess: () => {
      utils.bookmark.getAll.invalidate();
    },
  });

  const archiveBookmark = trpc.bookmark.archive.useMutation({
    onSuccess: () => {
      utils.bookmark.getAll.invalidate();
    },
  });

  const pinBookmark = trpc.bookmark.pin.useMutation({
    onSuccess: () => {
      utils.bookmark.getAll.invalidate();
    },
  });

  const handleDelete = (bookmarkId: string) => {
    if (confirm("Are you sure you want to delete this bookmark?")) {
      deleteBookmark.mutate({ id: bookmarkId });
    }
  };

  const handleArchive = (bookmarkId: string) => {
    archiveBookmark.mutate({ id: bookmarkId });
  };

  const handlePin = (bookmarkId: string) => {
    pinBookmark.mutate({ id: bookmarkId });
  };

  const handleCopyUrl = (url: string) => {
    // URL is already copied in the card component
    console.log("URL copied:", url);
  };

  const handleShare = (bookmark: Bookmark) => {
    if (navigator.share) {
      navigator
        .share({
          title: bookmark.title,
          text: bookmark.description || bookmark.title,
          url: bookmark.url,
        })
        .catch(() => {
          // Fallback: copy URL to clipboard
          navigator.clipboard.writeText(bookmark.url);
        });
    } else {
      // Fallback: copy URL to clipboard
      navigator.clipboard.writeText(bookmark.url);
    }
  };

  const handleEdit = (bookmark: Bookmark) => {
    // For now, just log. In a real app, you'd open an edit modal
    console.log("Edit bookmark:", bookmark);
    // TODO: Implement edit modal
  };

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
        <BookmarkCard
          key={bookmark.id}
          bookmark={bookmark}
          onEdit={handleEdit}
          onDelete={handleDelete}
          onArchive={handleArchive}
          onPin={handlePin}
          onCopyUrl={handleCopyUrl}
          onShare={handleShare}
        />
      ))}
    </div>
  );
}
