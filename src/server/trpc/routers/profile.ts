import { z } from "zod";
import { createTRPCRouter, protectedProcedure } from "../trpc";
import { profiles } from "@/server/db/schema";
import { eq } from "drizzle-orm";

export const profileRouter = createTRPCRouter({
  // Get current user's profile
  get: protectedProcedure.query(async ({ ctx }) => {
    const [profile] = await ctx.db
      .select({
        id: profiles.id,
        email: profiles.email,
        fullName: profiles.fullName,
        avatarUrl: profiles.avatarUrl,
        bio: profiles.bio,
        website: profiles.website,
        totalBookmarks: profiles.totalBookmarks,
        totalTags: profiles.totalTags,
        createdAt: profiles.createdAt,
        updatedAt: profiles.updatedAt,
        lastSignInAt: profiles.lastSignInAt,
      })
      .from(profiles)
      .where(eq(profiles.id, ctx.user.id))
      .limit(1);

    return profile;
  }),

  // Update user profile
  update: protectedProcedure
    .input(
      z.object({
        fullName: z.string().optional(),
        avatarUrl: z.string().optional(),
        bio: z.string().optional(),
        website: z.string().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const [updatedProfile] = await ctx.db
        .update(profiles)
        .set({
          ...input,
          updatedAt: new Date(),
        })
        .where(eq(profiles.id, ctx.user.id))
        .returning({
          id: profiles.id,
          email: profiles.email,
          fullName: profiles.fullName,
          avatarUrl: profiles.avatarUrl,
          bio: profiles.bio,
          website: profiles.website,
          totalBookmarks: profiles.totalBookmarks,
          totalTags: profiles.totalTags,
          updatedAt: profiles.updatedAt,
        });

      return updatedProfile;
    }),

  // Create profile for new user (called during signup)
  create: protectedProcedure
    .input(
      z.object({
        email: z.string().email(),
        fullName: z.string().optional(),
        avatarUrl: z.string().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const [newProfile] = await ctx.db
        .insert(profiles)
        .values({
          id: ctx.user.id,
          email: input.email,
          fullName: input.fullName,
          avatarUrl: input.avatarUrl,
        })
        .returning({
          id: profiles.id,
          email: profiles.email,
          fullName: profiles.fullName,
          avatarUrl: profiles.avatarUrl,
          bio: profiles.bio,
          website: profiles.website,
          totalBookmarks: profiles.totalBookmarks,
          totalTags: profiles.totalTags,
          createdAt: profiles.createdAt,
        });

      return newProfile;
    }),
});
