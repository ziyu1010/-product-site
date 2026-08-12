const CHANGE_EVENT = "local-store-changed";

function dispatchChange(key: string) {
  window.dispatchEvent(new CustomEvent(CHANGE_EVENT, { detail: key }));
}

// useSyncExternalStore requires getSnapshot to return a referentially stable
// value when nothing changed. JSON.parse (and a fresh `[]` fallback) would
// otherwise return a new array/object on every call, causing React to think
// the store changes on every render — an infinite render loop.
const cache = new Map<string, { raw: string | null; value: unknown }>();

export function readLocalStore<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;

  const raw = window.localStorage.getItem(key);
  const cached = cache.get(key);
  if (cached && cached.raw === raw) {
    return cached.value as T;
  }

  let value: T;
  try {
    value = raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    value = fallback;
  }

  cache.set(key, { raw, value });
  return value;
}

export function writeLocalStore<T>(key: string, value: T) {
  if (typeof window === "undefined") return;
  const raw = JSON.stringify(value);
  window.localStorage.setItem(key, raw);
  cache.set(key, { raw, value });
  dispatchChange(key);
}

export function subscribeLocalStore(key: string, callback: () => void) {
  if (typeof window === "undefined") return () => {};

  const handleCustom = (event: Event) => {
    if ((event as CustomEvent<string>).detail === key) callback();
  };
  const handleStorage = (event: StorageEvent) => {
    if (event.key === key) callback();
  };

  window.addEventListener(CHANGE_EVENT, handleCustom);
  window.addEventListener("storage", handleStorage);
  return () => {
    window.removeEventListener(CHANGE_EVENT, handleCustom);
    window.removeEventListener("storage", handleStorage);
  };
}
