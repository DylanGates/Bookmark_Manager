"use client";

import { Home, Archive, Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { trpc } from "@/lib/trpc";
import { useState } from "react";

interface SidebarProps {
  className?: string;
}

export function Sidebar({ className }: SidebarProps) {
  const pathname = usePathname();
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const { data: tags } = trpc.tag.getAll.useQuery();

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
              onClick={() => setIsMobileOpen(false)}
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
              onClick={() => setIsMobileOpen(false)}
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
      {/* Mobile menu button */}
      <button
        onClick={() => setIsMobileOpen(!isMobileOpen)}
        className="fixed left-4 top-4 z-50 rounded-lg bg-white p-2 shadow-md lg:hidden"
      >
        {isMobileOpen ? (
          <X className="h-6 w-6" />
        ) : (
          <Menu className="h-6 w-6" />
        )}
      </button>

      {/* Mobile sidebar overlay */}
      {isMobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={() => setIsMobileOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-40 w-64 border-r border-gray-200 bg-white p-6 transition-transform lg:translate-x-0",
          isMobileOpen ? "translate-x-0" : "-translate-x-full",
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
