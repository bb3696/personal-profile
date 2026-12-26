// Preserve in-memory edits across client-side navigation if storage is denied.
const unsaved = new Map();

export function readStorageItem(key) {
  if (unsaved.has(key)) return unsaved.get(key);
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function writeStorageItem(key, value) {
  try {
    if (value === null) window.localStorage.removeItem(key);
    else window.localStorage.setItem(key, value);
    unsaved.delete(key);
    return true;
  } catch {
    unsaved.set(key, value);
    return false;
  }
}

export function hasUnsavedChanges(key) {
  return unsaved.has(key);
}
