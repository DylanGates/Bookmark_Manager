import { createTRPCRouter } from "./trpc";
import { bookmarkRouter } from "./routers/bookmark";
import { tagRouter } from "./routers/tag";
import { profileRouter } from "./routers/profile";

/**
 * This is the primary router for your server.
 */
export const appRouter = createTRPCRouter({
  bookmark: bookmarkRouter,
  tag: tagRouter,
  profile: profileRouter,
});

// Export type definition of API
export type AppRouter = typeof appRouter;
