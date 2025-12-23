"use client";

import { Eye, Calendar, MoreVertical, Pin } from "lucide-react";
import Image from "next/image";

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
  tags: Tag[];
}

interface BookmarkCardProps {
  bookmark: Bookmark;
}

const formatDate = (date: Date) => {
  return date.toLocaleDateString();
};

export function BookmarkCard({ bookmark }: BookmarkCardProps) {
  const domain = new URL(bookmark.url).hostname.replace("www.", "");

  return (
    <div className="group relative flex flex-col rounded-lg border border-gray-200 bg-white p-6 transition-shadow hover:shadow-lg">
      {/* Header */}
      <div className="mb-4 flex items-start gap-3">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-gray-100">
          {bookmark.favicon ? (
            <Image
              src={bookmark.favicon}
              alt=""
              width={32}
              height={32}
              className="rounded"
            />
          ) : (
            <div className="text-xl font-semibold text-gray-400">
              {bookmark.title[0]?.toUpperCase()}
            </div>
          )}
        </div>

        <div className="min-w-0 flex-1">
          <h3 className="mb-1 line-clamp-1 font-semibold text-gray-900">
            {bookmark.title}
          </h3>
          <p className="text-sm text-gray-500">{domain}</p>
        </div>

        <button className="shrink-0 opacity-0 transition-opacity group-hover:opacity-100">
          <MoreVertical className="h-5 w-5 text-gray-400" />
        </button>
      </div>

      {/* Description */}
      {bookmark.description && (
        <p className="mb-4 line-clamp-3 text-sm text-gray-600">
          {bookmark.description}
        </p>
      )}

      {/* Tags */}
      {bookmark.tags.length > 0 && (
        <div className="mb-4 flex flex-wrap gap-2">
          {bookmark.tags.map((tag) => (
            <span
              key={tag.id}
              className="rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-700"
            >
              {tag.name}
            </span>
          ))}
        </div>
      )}

      {/* Footer */}
      <div className="mt-auto flex items-center gap-4 text-xs text-gray-500">
        <div className="flex items-center gap-1">
          <Eye className="h-4 w-4" />
          <span>{bookmark.viewCount}</span>
        </div>

        <div className="flex items-center gap-1">
          <Calendar className="h-4 w-4" />
          <span>{formatDate(bookmark.lastVisited || bookmark.createdAt)}</span>
        </div>

        <button className="ml-auto opacity-0 transition-opacity group-hover:opacity-100">
          <Pin className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
