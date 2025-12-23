import { createTRPCRouter, protectedProcedure } from "../trpc";
import { z } from "zod";
import * as schema from "@/server/db/schema";
import { eq, and, desc, asc, sql, or } from "drizzle-orm";
import { crawlBookmark } from "@/server/services/crawler";
import { indexBookmark, searchBookmarks } from "@/server/services/search";
import { generateAISummary } from "@/server/services/ai";

function getOrderByClause(sortBy?: string) {
  switch (sortBy) {
    case "createdAt_desc":
      return desc(schema.bookmarks.createdAt);
    case "createdAt_asc":
      return asc(schema.bookmarks.createdAt);
    case "title_asc":
      return asc(schema.bookmarks.title);
    case "title_desc":
      return desc(schema.bookmarks.title);
    case "viewCount_desc":
      return desc(schema.bookmarks.viewCount);
    case "lastVisited_desc":
      return desc(
        sql`COALESCE(${schema.bookmarks.lastVisited}, ${schema.bookmarks.createdAt})`
      );
    default:
      return desc(schema.bookmarks.createdAt);
  }
}

export const bookmarkRouter = createTRPCRouter({
  // Get all bookmarks
  getAll: protectedProcedure
    .input(
      z.object({
        archived: z.boolean().optional(),
        tagId: z.string().uuid().optional(),
        search: z.string().optional(),
        sortBy: z.string().optional(),
      })
    )
    .query(async ({ ctx, input }) => {
      const userId = ctx.user.id;

      let bookmarkIds: string[] | undefined;

      // If search is provided, try Meilisearch first, fallback to database search
      if (input.search && input.search.trim()) {
        const searchResults = await searchBookmarks(input.search.trim());
        if (searchResults.length > 0) {
          bookmarkIds = searchResults.map((result) => result.id);
        } else {
          // Fallback to database search if Meilisearch returns no results or is not configured
          // We'll filter in the query below
        }
      }

      const baseQuery = ctx.db
        .select({
          id: schema.bookmarks.id,
          title: schema.bookmarks.title,
          url: schema.bookmarks.url,
          description: schema.bookmarks.description,
          favicon: schema.bookmarks.favicon,
          viewCount: schema.bookmarks.viewCount,
          lastVisited: schema.bookmarks.lastVisited,
          createdAt: schema.bookmarks.createdAt,
          isArchived: schema.bookmarks.isArchived,
          isPinned: schema.bookmarks.isPinned,
        })
        .from(schema.bookmarks)
        .where(
          and(
            eq(schema.bookmarks.userId, userId),
            input.archived !== undefined
              ? eq(schema.bookmarks.isArchived, input.archived)
              : undefined,
            bookmarkIds
              ? sql`${schema.bookmarks.id} = ANY(${bookmarkIds})`
              : undefined,
            input.search && !bookmarkIds
              ? or(
                  sql`${schema.bookmarks.title} ILIKE ${`%${input.search}%`}`,
                  sql`${
                    schema.bookmarks.description
                  } ILIKE ${`%${input.search}%`}`,
                  sql`${schema.bookmarks.url} ILIKE ${`%${input.search}%`}`
                )
              : undefined
          )
        )
        .orderBy(getOrderByClause(input.sortBy));

      const bookmarks = await baseQuery;

      // Get tags for each bookmark
      const bookmarksWithTags = await Promise.all(
        bookmarks.map(async (bookmark) => {
          const tags = await ctx.db
            .select({
              id: schema.tags.id,
              name: schema.tags.name,
            })
            .from(schema.bookmarkTags)
            .innerJoin(
              schema.tags,
              eq(schema.bookmarkTags.tagId, schema.tags.id)
            )
            .where(eq(schema.bookmarkTags.bookmarkId, bookmark.id));

          return {
            ...bookmark,
            tags,
          };
        })
      );

      return bookmarksWithTags;
    }),

  // Get a single bookmark
  getById: protectedProcedure
    .input(z.object({ id: z.string().uuid() }))
    .query(async ({ ctx, input }) => {
      const userId = ctx.user.id;

      const bookmark = await ctx.db.query.bookmarks.findFirst({
        where: and(
          eq(schema.bookmarks.id, input.id),
          eq(schema.bookmarks.userId, userId)
        ),
        with: {
          bookmarkTags: {
            with: {
              tag: true,
            },
          },
        },
      });

      if (!bookmark) {
        throw new Error("Bookmark not found");
      }

      // Update view count and last visited
      await ctx.db
        .update(schema.bookmarks)
        .set({
          viewCount: sql`${schema.bookmarks.viewCount} + 1`,
          lastVisited: new Date(),
        })
        .where(eq(schema.bookmarks.id, input.id));

      return bookmark;
    }),

  // Create a bookmark
  create: protectedProcedure
    .input(
      z.object({
        url: z.string().url(),
        title: z.string().optional(),
        description: z.string().optional(),
        tagIds: z.array(z.string().uuid()).optional(),
        crawl: z.boolean().optional().default(true),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const userId = ctx.user.id;

      // Crawl the URL to get metadata
      let metadata = {
        title: input.title || input.url,
        description: input.description || "",
        favicon: "",
        fullContent: "",
      };

      if (input.crawl) {
        try {
          const crawled = await crawlBookmark(input.url);
          metadata = { ...metadata, ...crawled };
        } catch (error) {
          console.error("Failed to crawl bookmark:", error);
        }
      }

      // Generate AI summary
      let aiSummary = "";
      if (metadata.fullContent) {
        try {
          aiSummary = await generateAISummary(metadata.fullContent);
        } catch (error) {
          console.error("Failed to generate AI summary:", error);
        }
      }

      // Create bookmark
      const [bookmark] = await ctx.db
        .insert(schema.bookmarks)
        .values({
          userId,
          url: input.url,
          title: metadata.title,
          description: metadata.description,
          favicon: metadata.favicon,
          fullContent: metadata.fullContent,
          aiSummary,
        })
        .returning();

      // Add tags
      if (input.tagIds && input.tagIds.length > 0) {
        await ctx.db.insert(schema.bookmarkTags).values(
          input.tagIds.map((tagId) => ({
            bookmarkId: bookmark.id,
            tagId,
          }))
        );
      }

      // Index in Meilisearch
      try {
        await indexBookmark({
          id: bookmark.id,
          title: bookmark.title,
          description: bookmark.description || "",
          url: bookmark.url,
          fullContent: bookmark.fullContent || "",
          aiSummary: bookmark.aiSummary || "",
        });
      } catch (error) {
        console.error("Failed to index bookmark:", error);
      }

      return bookmark;
    }),

  // Update a bookmark
  update: protectedProcedure
    .input(
      z.object({
        id: z.string().uuid(),
        title: z.string().optional(),
        description: z.string().optional(),
        isArchived: z.boolean().optional(),
        tagIds: z.array(z.string().uuid()).optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const userId = ctx.user.id;
      const { id, tagIds, ...updateData } = input;

      // Update bookmark
      const [bookmark] = await ctx.db
        .update(schema.bookmarks)
        .set({
          ...updateData,
          updatedAt: new Date(),
        })
        .where(
          and(eq(schema.bookmarks.id, id), eq(schema.bookmarks.userId, userId))
        )
        .returning();

      if (!bookmark) {
        throw new Error("Bookmark not found");
      }

      // Update tags if provided
      if (tagIds) {
        // Remove existing tags
        await ctx.db
          .delete(schema.bookmarkTags)
          .where(eq(schema.bookmarkTags.bookmarkId, id));

        // Add new tags
        if (tagIds.length > 0) {
          await ctx.db.insert(schema.bookmarkTags).values(
            tagIds.map((tagId) => ({
              bookmarkId: id,
              tagId,
            }))
          );
        }
      }

      return bookmark;
    }),

  // Delete a bookmark
  delete: protectedProcedure
    .input(z.object({ id: z.string().uuid() }))
    .mutation(async ({ ctx, input }) => {
      const userId = ctx.user.id;

      await ctx.db
        .delete(schema.bookmarks)
        .where(
          and(
            eq(schema.bookmarks.id, input.id),
            eq(schema.bookmarks.userId, userId)
          )
        );

      return { success: true };
    }),

  // Archive/Unarchive a bookmark
  archive: protectedProcedure
    .input(z.object({ id: z.string().uuid() }))
    .mutation(async ({ ctx, input }) => {
      const userId = ctx.user.id;

      // Get current archive status
      const bookmark = await ctx.db.query.bookmarks.findFirst({
        where: and(
          eq(schema.bookmarks.id, input.id),
          eq(schema.bookmarks.userId, userId)
        ),
      });

      if (!bookmark) {
        throw new Error("Bookmark not found");
      }

      // Toggle archive status
      await ctx.db
        .update(schema.bookmarks)
        .set({
          isArchived: !bookmark.isArchived,
          updatedAt: new Date(),
        })
        .where(eq(schema.bookmarks.id, input.id));

      return { success: true, isArchived: !bookmark.isArchived };
    }),

  // Pin/Unpin a bookmark
  pin: protectedProcedure
    .input(z.object({ id: z.string().uuid() }))
    .mutation(async ({ ctx, input }) => {
      const userId = ctx.user.id;

      // Ensure the is_pinned column exists
      await ctx.db.execute(
        sql`ALTER TABLE bookmarks ADD COLUMN IF NOT EXISTS is_pinned BOOLEAN DEFAULT FALSE NOT NULL`
      );

      // Get current pin status
      const bookmark = await ctx.db.query.bookmarks.findFirst({
        where: and(
          eq(schema.bookmarks.id, input.id),
          eq(schema.bookmarks.userId, userId)
        ),
      });

      if (!bookmark) {
        throw new Error("Bookmark not found");
      }

      // Toggle pin status
      const currentPinned = (bookmark as any).isPinned || false;
      await ctx.db
        .update(schema.bookmarks)
        .set({
          isPinned: !currentPinned,
          updatedAt: new Date(),
        })
        .where(eq(schema.bookmarks.id, input.id));

      return { success: true, isPinned: !currentPinned };
    }),
});
