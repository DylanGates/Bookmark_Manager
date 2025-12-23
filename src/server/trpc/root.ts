import { createTRPCRouter } from "./trpc";
import { bookmarkRouter } from "./routers/bookmark";
import { tagRouter } from "./routers/tag";

/**
 * This is the primary router for your server.
 */
export const appRouter = createTRPCRouter({
  bookmark: bookmarkRouter,
  tag: tagRouter,
});

// Export type definition of API
export type AppRouter = typeof appRouter;
