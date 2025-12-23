"use client";

import { useState, useEffect } from "react";
import { X, Plus, Tag } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";

interface TagSelectorProps {
  selectedTagIds: string[];
  onTagsChange: (tagIds: string[]) => void;
  className?: string;
}

export function TagSelector({
  selectedTagIds,
  onTagsChange,
  className,
}: TagSelectorProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [newTagName, setNewTagName] = useState("");
  const [searchQuery, setSearchQuery] = useState("");

  const { data: allTags = [], isLoading } = trpc.tag.getAll.useQuery();
  const createTag = trpc.tag.create.useMutation();
  const utils = trpc.useUtils();

  // Filter tags based on search query
  const filteredTags = allTags.filter((tag) =>
    tag.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Get selected tags
  const selectedTags = allTags.filter((tag) => selectedTagIds.includes(tag.id));

  const handleCreateTag = async () => {
    if (!newTagName.trim()) return;

    try {
      const newTag = await createTag.mutateAsync({ name: newTagName.trim() });
      utils.tag.getAll.invalidate();

      // Add the new tag to selection
      onTagsChange([...selectedTagIds, newTag.id]);
      setNewTagName("");
      toast.success(`Tag "${newTag.name}" created`);
    } catch (error) {
      toast.error("Failed to create tag");
    }
  };

  const handleTagToggle = (tagId: string) => {
    if (selectedTagIds.includes(tagId)) {
      onTagsChange(selectedTagIds.filter((id) => id !== tagId));
    } else {
      onTagsChange([...selectedTagIds, tagId]);
    }
  };

  const handleRemoveTag = (tagId: string) => {
    onTagsChange(selectedTagIds.filter((id) => id !== tagId));
  };

  return (
    <div className={className}>
      <label className="mb-1 block text-sm font-medium text-gray-700">
        Tags
      </label>

      {/* Selected tags display */}
      {selectedTags.length > 0 && (
        <div className="mb-2 flex flex-wrap gap-1">
          {selectedTags.map((tag) => (
            <Badge
              key={tag.id}
              variant="secondary"
              className="flex items-center gap-1"
            >
              <Tag className="h-3 w-3" />
              {tag.name}
              <button
                onClick={() => handleRemoveTag(tag.id)}
                className="ml-1 hover:text-red-600"
              >
                <X className="h-3 w-3" />
              </button>
            </Badge>
          ))}
        </div>
      )}

      {/* Tag selector button */}
      <Button
        type="button"
        variant="outline"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full justify-start"
      >
        <Tag className="mr-2 h-4 w-4" />
        {selectedTags.length > 0
          ? `${selectedTags.length} tag${
              selectedTags.length > 1 ? "s" : ""
            } selected`
          : "Select tags"}
      </Button>

      {/* Tag selection dropdown */}
      {isOpen && (
        <div className="mt-2 rounded-md border border-gray-200 bg-white p-3 shadow-lg">
          {/* Search */}
          <Input
            placeholder="Search tags..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="mb-3"
          />

          {/* Create new tag */}
          <div className="mb-3 flex gap-2">
            <Input
              placeholder="Create new tag..."
              value={newTagName}
              onChange={(e) => setNewTagName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  handleCreateTag();
                }
              }}
            />
            <Button
              type="button"
              size="sm"
              onClick={handleCreateTag}
              disabled={!newTagName.trim() || createTag.isPending}
            >
              <Plus className="h-4 w-4" />
            </Button>
          </div>

          {/* Tag list */}
          <div className="max-h-40 overflow-y-auto">
            {isLoading ? (
              <div className="text-sm text-gray-500">Loading tags...</div>
            ) : filteredTags.length === 0 ? (
              <div className="text-sm text-gray-500">
                {searchQuery ? "No tags found" : "No tags yet"}
              </div>
            ) : (
              <div className="space-y-1">
                {filteredTags.map((tag) => (
                  <label
                    key={tag.id}
                    className="flex items-center space-x-2 cursor-pointer hover:bg-gray-50 p-1 rounded"
                  >
                    <input
                      type="checkbox"
                      checked={selectedTagIds.includes(tag.id)}
                      onChange={() => handleTagToggle(tag.id)}
                      className="rounded border-gray-300"
                    />
                    <span className="text-sm flex-1">{tag.name}</span>
                    <span className="text-xs text-gray-400">
                      {tag.count} bookmark{tag.count !== 1 ? "s" : ""}
                    </span>
                  </label>
                ))}
              </div>
            )}
          </div>

          {/* Close button */}
          <div className="mt-3 pt-2 border-t">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setIsOpen(false)}
              className="w-full"
            >
              Done
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
