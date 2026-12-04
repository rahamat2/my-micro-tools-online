"use client";

import { useSyncExternalStore } from "react";

const listCache = new Map<string, { raw: string | null; value: string[] }>();
const serverSnapshot: string[] = [];

function subscribe(key: string, callback: () => void) {
  const onStorage = (event: StorageEvent) => {
    if (event.key === key || event.key === null) callback();
  };
  const onPreference = (event: Event) => {
    if ((event as CustomEvent<string>).detail === key) callback();
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener("micro-tools-preference", onPreference);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener("micro-tools-preference", onPreference);
  };
}

function getSnapshot(key: string): string[] {
  let raw: string | null;
  try { raw = window.localStorage.getItem(key); }
  catch (error) {
    console.warn(`Could not read ${key} from local storage.`, error);
    return serverSnapshot;
  }
  const cached = listCache.get(key);
  if (cached?.raw === raw) return cached.value;

  let value: string[] = [];
  if (raw) {
    try {
      const parsed: unknown = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.every((entry) => typeof entry === "string")) value = parsed;
    } catch (error) {
      console.warn(`Could not parse ${key} from local storage.`, error);
    }
  }
  listCache.set(key, { raw, value });
  return value;
}

export function useLocalList(key: string) {
  const values = useSyncExternalStore(
    (callback) => subscribe(key, callback),
    () => getSnapshot(key),
    () => serverSnapshot,
  );

  const update = (next: string[]) => {
    try {
      window.localStorage.setItem(key, JSON.stringify(next));
      window.dispatchEvent(new CustomEvent("micro-tools-preference", { detail: key }));
    } catch (error) {
      console.warn(`Could not save ${key} to local storage.`, error);
    }
  };
  const toggle = (id: string) =>
    update(values.includes(id) ? values.filter((value) => value !== id) : [id, ...values]);
  const add = (id: string, limit = 6) =>
    update([id, ...values.filter((value) => value !== id)].slice(0, limit));

  return { values, toggle, add };
}
