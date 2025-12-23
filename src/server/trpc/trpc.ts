import { db } from "@/server/db";
import * as schema from "@/server/db/schema";
import { eq, and, desc } from "drizzle-orm";
import { z } from "zod";
import { initTRPC, TRPCError } from "@trpc/server";
import { supabaseAdmin } from "@/lib/supabase";
import superjson from "superjson";

/**
 * Create context for tRPC
 */
export const createTRPCContext = async (opts: { headers: Headers }) => {
  // Get user from Supabase auth header
  const authHeader = opts.headers.get("authorization");
  let user = null;

  if (authHeader) {
    const token = authHeader.replace("Bearer ", "");
    const {
      data: { user: supabaseUser },
    } = await supabaseAdmin.auth.getUser(token);
    user = supabaseUser;
  }

  return {
    db,
    user,
    ...opts,
  };
};

/**
 * Initialize tRPC
 */
const t = initTRPC.context<typeof createTRPCContext>().create({
  transformer: superjson,
});

/**
 * Middleware to check if user is authenticated
 */
const isAuthed = t.middleware(({ next, ctx }) => {
  if (!ctx.user) {
    throw new TRPCError({ code: "UNAUTHORIZED" });
  }
  return next({
    ctx: {
      user: ctx.user,
    },
  });
});

/**
 * Export reusable router and procedure helpers
 */
export const createTRPCRouter = t.router;
export const publicProcedure = t.procedure;
export const protectedProcedure = t.procedure.use(isAuthed);
