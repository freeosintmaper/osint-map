export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

export type StorageProvider = StorageLike | (() => StorageLike);

export interface WriteJsonResult {
  ok: boolean;
  error: string;
}

function resolveStorage(provider: StorageProvider): StorageLike {
  return typeof provider === 'function' ? provider() : provider;
}

/**
 * Reads a JSON object from browser-like storage.
 * Invalid JSON, inaccessible storage, arrays and primitive values safely
 * produce an empty object, matching the legacy utility.
 */
export function readObject(
  storageProvider: StorageProvider,
  key: string
): Record<string, unknown> {
  try {
    const storage = resolveStorage(storageProvider);
    const value: unknown = JSON.parse(storage.getItem(key) || '{}');
    return value !== null && typeof value === 'object' && !Array.isArray(value)
      ? value as Record<string, unknown>
      : {};
  } catch {
    return {};
  }
}

/** Serializes and stores a value, returning a non-throwing status object. */
export function writeJson(
  storageProvider: StorageProvider,
  key: string,
  value: unknown
): WriteJsonResult {
  try {
    const storage = resolveStorage(storageProvider);
    storage.setItem(key, JSON.stringify(value));
    return { ok: true, error: '' };
  } catch (error: unknown) {
    const message = error && typeof error === 'object' && 'message' in error
      ? String((error as { message?: unknown }).message || error)
      : String(error);
    return { ok: false, error: message };
  }
}
