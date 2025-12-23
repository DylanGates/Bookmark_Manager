"use client";

import { Plus } from "lucide-react";
import { useState } from "react";
import { AddBookmarkModal } from "./add-bookmark-modal";

export function AddBookmarkButton() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        className="flex items-center gap-2 rounded-lg bg-teal-700 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-teal-800"
      >
        <Plus className="h-5 w-5" />
        Add Bookmark
      </button>

      <AddBookmarkModal isOpen={isOpen} onClose={() => setIsOpen(false)} />
    </>
  );
}
