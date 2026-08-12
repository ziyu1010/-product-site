"use client";

import { useSyncExternalStore, useCallback } from "react";
import {
  getFavoriteIds,
  isFavorite,
  toggleFavorite,
  removeFavorite,
  subscribeFavorites,
} from "@/lib/stores/favorites";

const EMPTY_FAVORITES: string[] = [];

function getServerSnapshot() {
  return EMPTY_FAVORITES;
}

export function useFavoriteIds() {
  return useSyncExternalStore(subscribeFavorites, getFavoriteIds, getServerSnapshot);
}

export function useIsFavorite(productId: string) {
  const subscribe = useCallback((cb: () => void) => subscribeFavorites(cb), []);
  const getSnapshot = useCallback(() => isFavorite(productId), [productId]);
  return useSyncExternalStore(subscribe, getSnapshot, () => false);
}

export { toggleFavorite, removeFavorite };
