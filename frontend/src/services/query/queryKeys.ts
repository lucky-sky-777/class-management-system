export const queryKeys = {
  auth: {
    all: ["auth"] as const,
    me: () => ["auth", "me"] as const,
  },
  classes: {
    all: ["classes"] as const,
    list: (userId?: string | number | null) => ["classes", "list", String(userId ?? "anon")] as const,
    suggestions: (limit: number) => ["classes", "suggestions", limit] as const,
    data: (classId: string | number) => ["classes", String(classId), "data"] as const,
    members: (classId: string | number) => ["classes", String(classId), "members"] as const,
    pendingRequests: (classId: string | number) => ["classes", String(classId), "join-requests"] as const,
    authorities: (classId: string | number) => ["classes", String(classId), "authorities"] as const,
    directories: (classId: string | number) => ["classes", String(classId), "directories"] as const,
    directoryDocs: (classId: string | number, directoryId: string | number) =>
      ["classes", String(classId), "directories", String(directoryId), "documents"] as const,
  },
  documents: {
    all: ["documents"] as const,
    recent: (classId?: string | number | null, limit = 12) =>
      ["documents", "recent", String(classId ?? "all"), limit] as const,
    detail: (documentId: string | number) => ["documents", String(documentId), "detail"] as const,
  },
  bookmarks: {
    all: ["bookmarks"] as const,
    ids: () => ["bookmarks", "ids"] as const,
    documents: () => ["bookmarks", "documents"] as const,
  },
  search: {
    all: ["search"] as const,
    results: (query: string, classId?: string | number, directoryId?: string | number) =>
      ["search", "results", query, String(classId ?? "all"), String(directoryId ?? "all")] as const,
    history: () => ["search", "history"] as const,
  },
  recommendations: {
    all: ["recommendations"] as const,
  },
  friends: {
    all: ["friends"] as const,
    summary: () => ["friends", "summary"] as const,
    list: (query?: string) => ["friends", "list", query ?? ""] as const,
    followers: () => ["friends", "followers"] as const,
    followings: () => ["friends", "followings"] as const,
    suggestions: (classId?: number, limit = 24) => ["friends", "suggestions", classId ?? "all", limit] as const,
    userSearch: (q: string) => ["friends", "user-search", q] as const,
    batchStatus: (idsKey: string) => ["friends", "batch-status", idsKey] as const,
    mutual: (targetUserId: number) => ["friends", "mutual", targetUserId] as const,
  },
  profile: {
    all: ["profile"] as const,
    detail: (userId: number) => ["profile", "detail", userId] as const,
    documents: (userId: number) => ["profile", "documents", userId] as const,
  },
  topics: {
    all: ["topics"] as const,
  },
  universities: {
    search: (keyword: string, page: number, perPage: number) =>
      ["universities", keyword, page, perPage] as const,
  },
};
