import { createTRPCRouter, protectedProcedure } from "../trpc";
import { z } from "zod";
import * as schema from "@/server/db/schema";
import { eq, and, sql } from "drizzle-orm";

export const tagRouter = createTRPCRouter({
  // Get all tags with bookmark counts
  getAll: protectedProcedure.query(async ({ ctx }) => {
    const userId = ctx.user.id;

    const tags = await ctx.db
      .select({
        id: schema.tags.id,
        name: schema.tags.name,
        count: sql<number>`count(${schema.bookmarkTags.bookmarkId})::int`,
      })
      .from(schema.tags)
      .leftJoin(
        schema.bookmarkTags,
        eq(schema.tags.id, schema.bookmarkTags.tagId)
      )
      .where(eq(schema.tags.userId, userId))
      .groupBy(schema.tags.id, schema.tags.name)
      .orderBy(schema.tags.name);

    return tags;
  }),

  // Get a single tag by ID
  getById: protectedProcedure
    .input(z.object({ id: z.string().uuid() }))
    .query(async ({ ctx, input }) => {
      const userId = ctx.user.id;

      const tag = await ctx.db.query.tags.findFirst({
        where: and(
          eq(schema.tags.id, input.id),
          eq(schema.tags.userId, userId)
        ),
      });

      return tag;
    }),

  // Create a tag
  create: protectedProcedure
    .input(
      z.object({
        name: z.string().min(1).max(50),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const userId = ctx.user.id;

      // Check if tag already exists
      const existing = await ctx.db.query.tags.findFirst({
        where: and(
          eq(schema.tags.userId, userId),
          eq(schema.tags.name, input.name)
        ),
      });

      if (existing) {
        return existing;
      }

      const [tag] = await ctx.db
        .insert(schema.tags)
        .values({
          userId,
          name: input.name,
        })
        .returning();

      return tag;
    }),

  // Delete a tag
  delete: protectedProcedure
    .input(z.object({ id: z.string().uuid() }))
    .mutation(async ({ ctx, input }) => {
      const userId = ctx.user.id;

      await ctx.db
        .delete(schema.tags)
        .where(
          and(eq(schema.tags.id, input.id), eq(schema.tags.userId, userId))
        );

      return { success: true };
    }),
});
