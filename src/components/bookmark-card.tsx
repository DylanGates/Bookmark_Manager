"use client";

import {
  Eye,
  Calendar,
  Pin,
  ExternalLink,
  Globe,
  MoreVertical,
  Edit,
  Trash2,
  Archive,
  Copy,
  Share2,
  Star,
} from "lucide-react";
import Image from "next/image";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
  CardAction,
} from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { useState } from "react";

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
  isArchived?: boolean;
  isPinned?: boolean;
}

interface BookmarkCardProps {
  bookmark: Bookmark;
  onEdit?: (bookmark: Bookmark) => void;
  onDelete?: (bookmarkId: string) => void;
  onArchive?: (bookmarkId: string) => void;
  onPin?: (bookmarkId: string) => void;
  onCopyUrl?: (url: string) => void;
  onShare?: (bookmark: Bookmark) => void;
}

const formatDate = (date: Date) => {
  return date.toLocaleDateString();
};

export function BookmarkCard({
  bookmark,
  onEdit,
  onDelete,
  onArchive,
  onPin,
  onCopyUrl,
  onShare,
}: BookmarkCardProps) {
  const [isCopied, setIsCopied] = useState(false);
  const domain = new URL(bookmark.url).hostname.replace("www.", "");

  const handleCopyUrl = async () => {
    try {
      await navigator.clipboard.writeText(bookmark.url);
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
      onCopyUrl?.(bookmark.url);
    } catch (err) {
      console.error("Failed to copy URL:", err);
    }
  };

  const handleCardClick = (e: React.MouseEvent) => {
    // Don't open link if clicking on interactive elements
    if ((e.target as HTMLElement).closest('button, [role="menuitem"]')) {
      return;
    }
    window.open(bookmark.url, "_blank", "noopener,noreferrer");
  };

  return (
    <Card
      className="group relative overflow-hidden transition-all duration-200 hover:shadow-lg hover:border-gray-300 cursor-pointer hover:scale-[1.02]"
      onClick={handleCardClick}
    >
      {/* Background gradient on hover */}
      <div className="absolute inset-0 bg-linear-to-br from-blue-50/50 to-purple-50/50 opacity-0 transition-opacity group-hover:opacity-100" />

      {/* Pinned indicator */}
      {bookmark.isPinned && (
        <div className="absolute top-3 right-3 z-10">
          <Star className="h-4 w-4 text-yellow-500 fill-yellow-500" />
        </div>
      )}

      <div className="relative">
        <CardHeader className="pb-4">
          {/* Favicon and Title Section */}
          <div className="flex items-start gap-3">
            {/* Favicon */}
            <div className="shrink-0">
              {bookmark.favicon ? (
                <div className="relative h-10 w-10 overflow-hidden rounded-lg border border-gray-200 bg-gray-50 shadow-sm">
                  <Image
                    src={bookmark.favicon}
                    alt=""
                    fill
                    className="object-cover"
                    onError={(e) => {
                      const target = e.target as HTMLImageElement;
                      target.style.display = "none";
                      const parent = target.parentElement;
                      if (parent) {
                        parent.innerHTML =
                          '<div class="flex h-full w-full items-center justify-center"><Globe className="h-5 w-5 text-gray-400" /></div>';
                      }
                    }}
                  />
                </div>
              ) : (
                <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-gray-200 bg-gray-50 shadow-sm">
                  <Globe className="h-5 w-5 text-gray-400" />
                </div>
              )}
            </div>

            {/* Title and Domain */}
            <div className="flex-1 min-w-0">
              <CardTitle className="text-lg leading-tight mb-1 line-clamp-2 group-hover:text-blue-600 transition-colors">
                {bookmark.title || "Untitled"}
              </CardTitle>
              <div className="flex items-center gap-1 text-sm text-gray-500">
                <Globe className="h-3 w-3" />
                <span className="truncate">{domain}</span>
                <ExternalLink className="h-3 w-3 ml-1 opacity-0 group-hover:opacity-100 transition-opacity" />
              </div>
            </div>
          </div>

          <CardAction>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-8 w-8 p-0 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-gray-100"
                  onClick={(e) => e.stopPropagation()}
                >
                  <MoreVertical className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48">
                <DropdownMenuItem
                  onClick={(e) => {
                    e.stopPropagation();
                    onEdit?.(bookmark);
                  }}
                  className="flex items-center gap-2"
                >
                  <Edit className="h-4 w-4" />
                  Edit bookmark
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={(e) => {
                    e.stopPropagation();
                    onPin?.(bookmark.id);
                  }}
                  className="flex items-center gap-2"
                >
                  <Pin className="h-4 w-4" />
                  {bookmark.isPinned ? "Unpin" : "Pin"} bookmark
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={(e) => {
                    e.stopPropagation();
                    handleCopyUrl();
                  }}
                  className="flex items-center gap-2"
                >
                  <Copy className="h-4 w-4" />
                  {isCopied ? "Copied!" : "Copy URL"}
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={(e) => {
                    e.stopPropagation();
                    onShare?.(bookmark);
                  }}
                  className="flex items-center gap-2"
                >
                  <Share2 className="h-4 w-4" />
                  Share bookmark
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={(e) => {
                    e.stopPropagation();
                    onArchive?.(bookmark.id);
                  }}
                  className="flex items-center gap-2 text-orange-600"
                >
                  <Archive className="h-4 w-4" />
                  {bookmark.isArchived ? "Unarchive" : "Archive"}
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={(e) => {
                    e.stopPropagation();
                    onDelete?.(bookmark.id);
                  }}
                  className="flex items-center gap-2 text-red-600"
                >
                  <Trash2 className="h-4 w-4" />
                  Delete bookmark
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </CardAction>
        </CardHeader>

        <CardContent className="pt-0">
          {/* Description */}
          {bookmark.description && (
            <p className="text-gray-600 text-sm leading-relaxed mb-4 line-clamp-3">
              {bookmark.description}
            </p>
          )}

          {/* Tags */}
          {bookmark.tags.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {bookmark.tags.slice(0, 3).map((tag) => (
                <span
                  key={tag.id}
                  className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-blue-50 text-blue-700 border border-blue-200 hover:bg-blue-100 transition-colors cursor-pointer"
                >
                  {tag.name}
                </span>
              ))}
              {bookmark.tags.length > 3 && (
                <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-gray-50 text-gray-600 border border-gray-200">
                  +{bookmark.tags.length - 3}
                </span>
              )}
            </div>
          )}
        </CardContent>

        <CardFooter className="pt-4 border-t border-gray-100">
          <div className="flex items-center justify-between w-full">
            <div className="flex items-center gap-4 text-xs text-gray-500">
              <div className="flex items-center gap-1">
                <Eye className="h-3.5 w-3.5" />
                <span>{bookmark.viewCount}</span>
              </div>
              <div className="flex items-center gap-1">
                <Calendar className="h-3.5 w-3.5" />
                <span>
                  {formatDate(bookmark.lastVisited || bookmark.createdAt)}
                </span>
              </div>
            </div>

            <Button
              variant="ghost"
              size="sm"
              className="h-8 w-8 p-0 hover:bg-gray-100"
              onClick={(e) => {
                e.stopPropagation();
                onPin?.(bookmark.id);
              }}
            >
              <Pin
                className={`h-4 w-4 ${
                  bookmark.isPinned
                    ? "text-yellow-500 fill-yellow-500"
                    : "text-gray-600"
                }`}
              />
            </Button>
          </div>
        </CardFooter>
      </div>
    </Card>
  );
}
