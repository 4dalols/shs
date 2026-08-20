// Helpers for reading and writing JSON values in localStorage

export function readJSON<T>(key: string, fallback: T): T {
  const value = localStorage.getItem(key);
  if (value === null) {
    return fallback;
  }
  try {
    return JSON.parse(value) as T;
  } catch (e) {
    return fallback;
  }
}

export function writeJSON(key: string, value: unknown): void {
  localStorage.setItem(key, JSON.stringify(value));
}

// Booleans are stored as the strings 'true'/'false'
export function readBoolean(key: string, fallback: boolean): boolean {
  const value = localStorage.getItem(key);
  return value === null ? fallback : value === 'true';
}

export function writeBoolean(key: string, value: boolean): void {
  localStorage.setItem(key, String(value));
}
