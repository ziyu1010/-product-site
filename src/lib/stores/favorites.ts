import { readLocalStore, writeLocalStore, subscribeLocalStore } from "@/lib/stores/local-store";

const KEY = "favorites";

export function getFavoriteIds(): string[] {
  return readLocalStore<string[]>(KEY, []);
}

export function isFavorite(productId: string): boolean {
  return getFavoriteIds().includes(productId);
}

export function toggleFavorite(productId: string): boolean {
  const current = getFavoriteIds();
  const exists = current.includes(productId);
  const next = exists ? current.filter((id) => id !== productId) : [...current, productId];
  writeLocalStore(KEY, next);
  return !exists;
}

export function removeFavorite(productId: string) {
  writeLocalStore(
    KEY,
    getFavoriteIds().filter((id) => id !== productId),
  );
}

/** Drops favorited IDs that are no longer valid (e.g. product was unpublished/deleted). */
export function pruneFavorites(validIds: string[]) {
  const current = getFavoriteIds();
  const validSet = new Set(validIds);
  const next = current.filter((id) => validSet.has(id));
  if (next.length !== current.length) {
    writeLocalStore(KEY, next);
  }
}

export function subscribeFavorites(callback: () => void) {
  return subscribeLocalStore(KEY, callback);
}
