"use client";

import { trpc } from "@/lib/trpc";
import { BookmarkCard } from "./bookmark-card";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { useState } from "react";
import { EditBookmarkModal } from "./edit-bookmark-modal";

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
  search?: string;
}

export function BookmarkGrid({
  archived,
  tagId,
  sortBy,
  search,
}: BookmarkGridProps) {
  const utils = trpc.useUtils();
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [selectedBookmark, setSelectedBookmark] = useState<Bookmark | null>(
    null
  );

  const { data: bookmarks, isLoading } = trpc.bookmark.getAll.useQuery({
    archived,
    tagId,
    search,
    sortBy,
  });

  // Mutations for bookmark actions
  const deleteBookmark = trpc.bookmark.delete.useMutation({
    onSuccess: () => {
      utils.bookmark.getAll.invalidate();
      toast.success("Bookmark deleted successfully");
    },
    onError: (error) => {
      toast.error("Failed to delete bookmark", {
        description: error.message,
      });
    },
  });

  const archiveBookmark = trpc.bookmark.archive.useMutation({
    onSuccess: (_, variables) => {
      utils.bookmark.getAll.invalidate();
      const isArchiving = !archived; // If we're not in archived view, we're archiving
      toast.success(isArchiving ? "Bookmark archived" : "Bookmark unarchived");
    },
    onError: (error) => {
      toast.error("Failed to archive bookmark", {
        description: error.message,
      });
    },
  });

  const pinBookmark = trpc.bookmark.pin.useMutation({
    onSuccess: (_, variables) => {
      utils.bookmark.getAll.invalidate();
      toast.success("Bookmark pin status updated");
    },
    onError: (error) => {
      toast.error("Failed to update pin status", {
        description: error.message,
      });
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
    toast.success("URL copied to clipboard", {
      description: url,
    });
  };

  const handleShare = (bookmark: Bookmark) => {
    if (navigator.share) {
      navigator
        .share({
          title: bookmark.title,
          text: bookmark.description || bookmark.title,
          url: bookmark.url,
        })
        .then(() => {
          toast.success("Bookmark shared successfully");
        })
        .catch(() => {
          // Fallback: copy URL to clipboard
          navigator.clipboard.writeText(bookmark.url);
          toast.success("URL copied to clipboard (sharing not supported)");
        });
    } else {
      // Fallback: copy URL to clipboard
      navigator.clipboard.writeText(bookmark.url);
      toast.success("URL copied to clipboard (sharing not supported)");
    }
  };

  const handleEdit = (bookmark: Bookmark) => {
    setSelectedBookmark(bookmark);
    setEditModalOpen(true);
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
    <>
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

      <EditBookmarkModal
        isOpen={editModalOpen}
        onClose={() => {
          setEditModalOpen(false);
          setSelectedBookmark(null);
        }}
        bookmark={selectedBookmark}
      />
    </>
  );
}
