import { MeiliSearch } from "meilisearch";

let client: MeiliSearch | null = null;

export function getSearchClient() {
  if (!client && process.env.MEILISEARCH_HOST) {
    client = new MeiliSearch({
      host: process.env.MEILISEARCH_HOST,
      apiKey: process.env.MEILISEARCH_MASTER_KEY,
    });
  }
  return client;
}

export interface BookmarkDocument {
  id: string;
  title: string;
  description: string;
  url: string;
  fullContent: string;
  aiSummary: string;
}

export async function initializeSearchIndex() {
  const client = getSearchClient();
  if (!client) {
    console.warn("Meilisearch not configured");
    return;
  }

  try {
    const index = client.index("bookmarks");

    // Configure searchable attributes
    await index.updateSearchableAttributes([
      "title",
      "description",
      "fullContent",
      "aiSummary",
      "url",
    ]);

    // Configure displayed attributes
    await index.updateDisplayedAttributes([
      "id",
      "title",
      "description",
      "url",
    ]);

    // Configure ranking rules
    await index.updateRankingRules([
      "words",
      "typo",
      "proximity",
      "attribute",
      "sort",
      "exactness",
    ]);

    console.log("Search index initialized successfully");
  } catch (error) {
    console.error("Error initializing search index:", error);
  }
}

export async function indexBookmark(bookmark: BookmarkDocument) {
  const client = getSearchClient();
  if (!client) return;

  try {
    const index = client.index("bookmarks");
    await index.addDocuments([bookmark]);
  } catch (error) {
    console.error("Error indexing bookmark:", error);
    throw error;
  }
}

export async function searchBookmarks(
  query: string,
  limit: number = 20
): Promise<BookmarkDocument[]> {
  const client = getSearchClient();
  if (!client) return [];

  try {
    const index = client.index("bookmarks");
    const results = await index.search(query, {
      limit,
    });

    return results.hits as unknown as BookmarkDocument[];
  } catch (error) {
    console.error("Error searching bookmarks:", error);
    return [];
  }
}

export async function deleteBookmarkFromIndex(bookmarkId: string) {
  const client = getSearchClient();
  if (!client) return;

  try {
    const index = client.index("bookmarks");
    await index.deleteDocument(bookmarkId);
  } catch (error) {
    console.error("Error deleting bookmark from index:", error);
  }
}
