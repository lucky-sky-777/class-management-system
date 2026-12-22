// The API accepts decimal Long IDs. Keep the original text to avoid rounding.
const maxId = 9_223_372_036_854_775_807n;

export function isResourceId(value: string): boolean {
  return /^\d+$/.test(value) && BigInt(value) <= maxId;
}

export function readFileId(search: URLSearchParams): string | null {
  const value = search.get("fileId");
  return value && isResourceId(value) ? value : null;
}
