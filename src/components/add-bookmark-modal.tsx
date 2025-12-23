"use client";

import { useState } from "react";
import { X, Loader2 } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { TagSelector } from "./tag-selector";

interface AddBookmarkModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function AddBookmarkModal({ isOpen, onClose }: AddBookmarkModalProps) {
  const [url, setUrl] = useState("");
  const [selectedTagIds, setSelectedTagIds] = useState<string[]>([]);
  const utils = trpc.useUtils();

  const createBookmark = trpc.bookmark.create.useMutation({
    onSuccess: () => {
      utils.bookmark.getAll.invalidate();
      utils.tag.getAll.invalidate();
      setUrl("");
      setSelectedTagIds([]);
      onClose();
      toast.success("Bookmark added successfully");
    },
    onError: (error) => {
      toast.error("Failed to add bookmark", {
        description: error.message,
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (url) {
      createBookmark.mutate({
        url,
        tagIds: selectedTagIds.length > 0 ? selectedTagIds : undefined,
        crawl: true,
      });
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-md rounded-lg bg-white p-6 shadow-xl">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xl font-semibold">Add Bookmark</h2>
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
              htmlFor="url"
              className="mb-1 block text-sm font-medium text-gray-700"
            >
              URL
            </label>
            <input
              type="url"
              id="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://example.com"
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500"
              required
              disabled={createBookmark.isPending}
            />
          </div>

          <TagSelector
            selectedTagIds={selectedTagIds}
            onTagsChange={setSelectedTagIds}
          />

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50"
              disabled={createBookmark.isPending}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={createBookmark.isPending}
              className="flex items-center gap-2 rounded-lg bg-teal-700 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-teal-800 disabled:opacity-50"
            >
              {createBookmark.isPending && (
                <Loader2 className="h-4 w-4 animate-spin" />
              )}
              {createBookmark.isPending ? "Adding..." : "Add"}
            </button>
          </div>

          {createBookmark.isError && (
            <p className="text-sm text-red-600">
              Failed to add bookmark. Please try again.
            </p>
          )}
        </form>
      </div>
    </div>
  );
}
