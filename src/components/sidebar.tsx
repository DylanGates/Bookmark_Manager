"use client";

import { Home, Archive, Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { trpc } from "@/lib/trpc";
import { useState } from "react";

interface SidebarProps {
  className?: string;
  onToggle?: (isOpen: boolean) => void;
  isOpen?: boolean;
}

export function Sidebar({ className, onToggle, isOpen = false }: SidebarProps) {
  const pathname = usePathname();
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const { data: tags } = trpc.tag.getAll.useQuery();

  // Use controlled state if provided, otherwise use internal state
  const isMenuOpen = onToggle ? isOpen : isMobileOpen;
  const toggleMenu = (open: boolean) => {
    if (onToggle) {
      onToggle(open);
    } else {
      setIsMobileOpen(open);
    }
  };

  const navigation = [
    { name: "Home", href: "/", icon: Home },
    { name: "Archived", href: "/archived", icon: Archive },
  ];

  const sidebarContent = (
    <>
      {/* Logo */}
      <div className="mb-8 flex items-center gap-2">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal-700 text-white">
          <svg
            className="h-5 w-5"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z"
            />
          </svg>
        </div>
        <span className="text-lg font-semibold">Bookmark Manager</span>
      </div>

      {/* Navigation */}
      <nav className="mb-8 space-y-1">
        {navigation.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href;

          return (
            <Link
              key={item.name}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                isActive
                  ? "bg-gray-200 text-gray-900"
                  : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
              )}
              onClick={() => toggleMenu(false)}
            >
              <Icon className="h-5 w-5" />
              {item.name}
            </Link>
          );
        })}
      </nav>

      {/* Tags */}
      <div>
        <h3 className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-gray-500">
          Tags
        </h3>
        <div className="space-y-1">
          {tags?.map((tag) => (
            <Link
              key={tag.id}
              href={`/?tag=${tag.id}`}
              className="flex items-center justify-between rounded-lg px-3 py-2 text-sm text-gray-600 transition-colors hover:bg-gray-100 hover:text-gray-900"
              onClick={() => toggleMenu(false)}
            >
              <span className="flex items-center gap-2">
                <input
                  type="checkbox"
                  className="rounded border-gray-300"
                  readOnly
                />
                {tag.name}
              </span>
              <span className="text-xs text-gray-400">{tag.count}</span>
            </Link>
          ))}

          {(!tags || tags.length === 0) && (
            <p className="px-3 py-2 text-sm text-gray-400">No tags yet</p>
          )}
        </div>
      </div>
    </>
  );

  return (
    <>
      {/* Mobile sidebar overlay */}
      {isMenuOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={() => toggleMenu(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-40 w-64 border-r border-gray-200 bg-white p-6 transition-transform lg:translate-x-0",
          isMenuOpen ? "translate-x-0" : "-translate-x-full",
          className
        )}
      >
        {sidebarContent}
      </aside>

      {/* Desktop sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-gray-200 bg-white p-6 lg:block">
        {sidebarContent}
      </aside>
    </>
  );
}

// Export mobile toggle button component
export function MobileMenuButton({
  onClick,
  isOpen,
}: {
  onClick: () => void;
  isOpen: boolean;
}) {
  return (
    <button
      onClick={onClick}
      className="flex h-10 w-10 items-center justify-center rounded-lg text-gray-700 transition-colors hover:bg-gray-100 lg:hidden"
      aria-label="Toggle menu"
    >
      {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
    </button>
  );
}
