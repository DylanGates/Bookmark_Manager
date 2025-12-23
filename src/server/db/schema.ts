import { relations } from "drizzle-orm";
import {
  pgTable,
  text,
  timestamp,
  uuid,
  integer,
  boolean,
  index,
  primaryKey,
  jsonb,
} from "drizzle-orm/pg-core";

// Profiles table (extends Supabase auth.users)
export const profiles = pgTable(
  "profiles",
  {
    id: uuid("id").primaryKey(), // References auth.users(id)
    email: text("email").notNull(),
    fullName: text("full_name"),
    avatarUrl: text("avatar_url"),
    bio: text("bio"),
    website: text("website"),

    // Preferences
    theme: text("theme").default("light"),
    bookmarksPerPage: integer("bookmarks_per_page").default(20),
    defaultView: text("default_view").default("grid"),

    // Statistics
    totalBookmarks: integer("total_bookmarks").default(0),
    totalTags: integer("total_tags").default(0),

    // Timestamps
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
    lastSignInAt: timestamp("last_sign_in_at"),
  },
  (profile) => ({
    emailIdx: index("profiles_email_idx").on(profile.email),
  })
);

// Activity log table
export const activityLog = pgTable(
  "activity_log",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id").notNull(), // References auth.users(id)
    action: text("action").notNull(), // 'created', 'updated', 'deleted', 'viewed', 'archived'
    resourceType: text("resource_type").notNull(), // 'bookmark', 'tag'
    resourceId: uuid("resource_id"),
    metadata: jsonb("metadata"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (log) => ({
    userIdIdx: index("activity_log_user_id_idx").on(log.userId),
    createdAtIdx: index("activity_log_created_at_idx").on(log.createdAt),
    resourceIdx: index("activity_log_resource_idx").on(
      log.resourceType,
      log.resourceId
    ),
  })
);

// Bookmarks table
export const bookmarks = pgTable(
  "bookmarks",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id").notNull(), // References auth.users(id)
    title: text("title").notNull(),
    url: text("url").notNull(),
    description: text("description"),
    favicon: text("favicon"),
    fullContent: text("full_content"), // For search
    aiSummary: text("ai_summary"), // OpenAI generated summary
    viewCount: integer("view_count").default(0).notNull(),
    isArchived: boolean("is_archived").default(false).notNull(),
    isPinned: boolean("is_pinned").default(false).notNull(),
    lastVisited: timestamp("last_visited"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (bookmark) => ({
    userIdIdx: index("bookmark_user_id_idx").on(bookmark.userId),
    urlIdx: index("bookmark_url_idx").on(bookmark.url),
    createdAtIdx: index("bookmark_created_at_idx").on(bookmark.createdAt),
  })
);

// Tags table
export const tags = pgTable(
  "tags",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id").notNull(), // References auth.users(id)
    name: text("name").notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (tag) => ({
    userIdNameIdx: index("tag_user_id_name_idx").on(tag.userId, tag.name),
  })
);

// Bookmark-Tags junction table
export const bookmarkTags = pgTable(
  "bookmark_tags",
  {
    bookmarkId: uuid("bookmark_id")
      .notNull()
      .references(() => bookmarks.id, { onDelete: "cascade" }),
    tagId: uuid("tag_id")
      .notNull()
      .references(() => tags.id, { onDelete: "cascade" }),
  },
  (bt) => ({
    pk: primaryKey({ columns: [bt.bookmarkId, bt.tagId] }),
    bookmarkIdIdx: index("bookmark_tag_bookmark_id_idx").on(bt.bookmarkId),
    tagIdIdx: index("bookmark_tag_tag_id_idx").on(bt.tagId),
  })
);

// Relations
export const profilesRelations = relations(profiles, ({ many }) => ({
  bookmarks: many(bookmarks),
  tags: many(tags),
  activityLog: many(activityLog),
}));

export const bookmarksRelations = relations(bookmarks, ({ one, many }) => ({
  profile: one(profiles, {
    fields: [bookmarks.userId],
    references: [profiles.id],
  }),
  bookmarkTags: many(bookmarkTags),
}));

export const tagsRelations = relations(tags, ({ one, many }) => ({
  profile: one(profiles, {
    fields: [tags.userId],
    references: [profiles.id],
  }),
  bookmarkTags: many(bookmarkTags),
}));

export const bookmarkTagsRelations = relations(bookmarkTags, ({ one }) => ({
  bookmark: one(bookmarks, {
    fields: [bookmarkTags.bookmarkId],
    references: [bookmarks.id],
  }),
  tag: one(tags, {
    fields: [bookmarkTags.tagId],
    references: [tags.id],
  }),
}));

export const activityLogRelations = relations(activityLog, ({ one }) => ({
  profile: one(profiles, {
    fields: [activityLog.userId],
    references: [profiles.id],
  }),
}));
