"use client";

import { useState, useEffect } from "react";
import { X, Loader2 } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { TagSelector } from "./tag-selector";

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

interface EditBookmarkModalProps {
  isOpen: boolean;
  onClose: () => void;
  bookmark: Bookmark | null;
}

export function EditBookmarkModal({
  isOpen,
  onClose,
  bookmark,
}: EditBookmarkModalProps) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [selectedTagIds, setSelectedTagIds] = useState<string[]>([]);
  const utils = trpc.useUtils();

  const updateBookmark = trpc.bookmark.update.useMutation({
    onSuccess: () => {
      utils.bookmark.getAll.invalidate();
      utils.tag.getAll.invalidate();
      onClose();
      toast.success("Bookmark updated successfully");
    },
    onError: (error) => {
      toast.error("Failed to update bookmark", {
        description: error.message,
      });
    },
  });

  useEffect(() => {
    if (bookmark) {
      setTitle(bookmark.title);
      setDescription(bookmark.description || "");
      setSelectedTagIds(bookmark.tags.map((tag) => tag.id));
    }
  }, [bookmark]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (bookmark && title.trim()) {
      updateBookmark.mutate({
        id: bookmark.id,
        title: title.trim(),
        description: description.trim() || undefined,
        tagIds: selectedTagIds,
      });
    }
  };

  if (!isOpen || !bookmark) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-md rounded-lg bg-white p-6 shadow-xl">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xl font-semibold">Edit Bookmark</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="title"
              className="mb-1 block text-sm font-medium text-gray-700"
            >
              Title
            </label>
            <input
              type="text"
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full rounded-md border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none"
              required
            />
          </div>

          <div>
            <label
              htmlFor="description"
              className="mb-1 block text-sm font-medium text-gray-700"
            >
              Description
            </label>
            <textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              className="w-full rounded-md border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none"
            />
          </div>

          <TagSelector
            selectedTagIds={selectedTagIds}
            onTagsChange={setSelectedTagIds}
          />

          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={updateBookmark.isPending || !title.trim()}
              className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
            >
              {updateBookmark.isPending && (
                <Loader2 className="mr-2 inline h-4 w-4 animate-spin" />
              )}
              {updateBookmark.isPending ? "Updating..." : "Update"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
