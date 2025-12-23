"use client";

import { ArrowDownUp, ArrowUp, ArrowDown } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";

export type SortOption = {
  value: string;
  label: string;
  icon: React.ReactNode;
};

const sortOptions: SortOption[] = [
  {
    value: "createdAt_desc",
    label: "Newest first",
    icon: <ArrowDown className="h-4 w-4" />,
  },
  {
    value: "createdAt_asc",
    label: "Oldest first",
    icon: <ArrowUp className="h-4 w-4" />,
  },
  {
    value: "title_asc",
    label: "Title A-Z",
    icon: <ArrowUp className="h-4 w-4" />,
  },
  {
    value: "title_desc",
    label: "Title Z-A",
    icon: <ArrowDown className="h-4 w-4" />,
  },
  {
    value: "viewCount_desc",
    label: "Most viewed",
    icon: <ArrowDown className="h-4 w-4" />,
  },
  {
    value: "lastVisited_desc",
    label: "Recently visited",
    icon: <ArrowDown className="h-4 w-4" />,
  },
];

interface SortDropdownProps {
  value: string;
  onValueChange: (value: string) => void;
}

export function SortDropdown({ value, onValueChange }: SortDropdownProps) {
  const currentOption = sortOptions.find((option) => option.value === value);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="outline"
          className="flex items-center gap-2"
        >
          <ArrowDownUp className="h-4 w-4" />
          Sort by
          {currentOption && (
            <>
              <span className="mx-1 text-gray-400">•</span>
              <span className="text-sm">{currentOption.label}</span>
            </>
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48">
        {sortOptions.map((option) => (
          <DropdownMenuItem
            key={option.value}
            onClick={() => onValueChange(option.value)}
            className="flex items-center gap-2"
          >
            {option.icon}
            {option.label}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}