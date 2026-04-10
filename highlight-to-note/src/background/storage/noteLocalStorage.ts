import type { Note } from "../models/Note.tsx";
import { STORAGE_KEYS } from "./storageKeys.ts";


export class NoteLocalStorage {

  private static ensureStorageAvailable(): void {
    if (!chrome?.storage?.local) {
      throw new Error("Chrome storage API is not available.");
    }
  }
  
  private static getNoteKey(noteId: string): string {
    return `${STORAGE_KEYS.NOTE_PREFIX}${noteId}`;
  }
  private static getUrlKey(url: string): string {
    const encoded = encodeURIComponent(url);
    return `${STORAGE_KEYS.NOTES_BY_URL_PREFIX}${encoded}`;
  }

    private static async safeGet<T>(key: string | string[], defaultValue: T): Promise<T> {
      this.ensureStorageAvailable();
    try {
      const result = await chrome.storage.local.get(key);

      if (Array.isArray(key)) {
        return result as unknown as T;
      }

      return (result[key] ?? defaultValue) as T;
    } catch (error) {
      console.error("Storage GET error:", error);
      return defaultValue;
    }
  }

  /**
   * Safe wrapper around chrome.storage.local.set
   */
  private static async safeSet(data: Record<string, unknown>): Promise<void> {
    this.ensureStorageAvailable();
    try {
      await chrome.storage.local.set(data);
    } catch (error) {
      console.error("Storage SET error:", error);
      throw error;
    }
  }

  /**
   * Safe wrapper for remove
   */
  private static async safeRemove(key: string): Promise<void> {
    this.ensureStorageAvailable();
    try {
      await chrome.storage.local.remove(key);
    } catch (error) {
      console.error("Storage REMOVE error:", error);
      throw error;
    }
  }

  static async create(note: Note): Promise<void> {
    if (!note?.id) {
      throw new Error("Cannot create note without valid ID.");
    }

    const noteKey = this.getNoteKey(note.id);
    const urlKey = this.getUrlKey(note.pageURL);

    const noteIndex = await this.safeGet<string[]>(STORAGE_KEYS.NOTE_INDEX, []);
    const urlIndex = await this.safeGet<string[]>(urlKey, []);

    if (noteIndex.includes(note.id)) {
      throw new Error(`Note with ID ${note.id} already exists.`);
    }

    // Update indexes
    noteIndex.push(note.id);
    urlIndex.push(note.id);

    await this.safeSet({
      [noteKey]: note,
      [STORAGE_KEYS.NOTE_INDEX]: noteIndex,
      [urlKey]: urlIndex
    });
  }

  // ==============================
  // READ - Single
  // ==============================

  static async getById(id: string): Promise<Note | null> {
    if (!id) return null;

    const noteKey = this.getNoteKey(id);
    return await this.safeGet<Note | null>(noteKey, null);
  }

  // ==============================
  // READ - All
  // ==============================

  static async getAll(): Promise<Note[]> {
    const noteIndex = await this.safeGet<string[]>(STORAGE_KEYS.NOTE_INDEX, []);
    if (noteIndex.length === 0) return [];

    const keys = noteIndex.map(id => this.getNoteKey(id));

    const result = await this.safeGet<Record<string, Note>>(keys, {});

    return Object.values(result).filter(Boolean);
  }

  // ==============================
  // READ - Latest
  // ==============================
//change to get all and sort by updatedAt 
  static async getLatest(limit: number = 10): Promise<Note[]> {
    const noteIndex = await this.safeGet<string[]>(STORAGE_KEYS.NOTE_INDEX, []);
    if (noteIndex.length === 0) return [];

    const latestIds = noteIndex;
    const keys = latestIds.map(id => this.getNoteKey(id));

    const result = await this.safeGet<Record<string, Note>>(keys, {});

    return Object.values(result).filter(Boolean).sort((a, b) => b.updatedAt - a.updatedAt).slice(0, limit)??[];
  }

  // ==============================
  // READ - By URL
  // ==============================

  static async getByUrl(url: string): Promise<Note[]> {
    if (!url) return [];

    const urlKey = this.getUrlKey(url);
    const ids = await this.safeGet<string[]>(urlKey, []);
    if (ids.length === 0) return [];

    const keys = ids.map(id => this.getNoteKey(id));
    const result = await this.safeGet<Record<string, Note>>(keys, {});

    return Object.values(result).filter(Boolean);
  }

  // ==============================
  // UPDATE
  // ==============================

  static async update(updatedNote: Note): Promise<void> {
    if (!updatedNote?.id) {
      throw new Error("Cannot update note without valid ID.");
    }

    const noteKey = this.getNoteKey(updatedNote.id);

    const existing = await this.safeGet<Note | null>(noteKey, null);
    if (!existing) {
      throw new Error(`Note with ID ${updatedNote.id} not found.`);
    }

    const merged: Note = {
      ...existing,
      ...updatedNote,
      updatedAt: Date.now()
    };

    await this.safeSet({ [noteKey]: merged });
  }

  // ==============================
  // DELETE
  // ==============================

  static async delete(id: string): Promise<void> {
    if (!id) return;

    const noteKey = this.getNoteKey(id);

    const existing = await this.safeGet<Note | null>(noteKey, null);
    if (!existing) return;

    const noteIndex = await this.safeGet<string[]>(STORAGE_KEYS.NOTE_INDEX, []);
    const urlKey = this.getUrlKey(existing.pageURL);
    const urlIds = await this.safeGet<string[]>(urlKey, []);

    // Remove from global index
    const newIndex = noteIndex.filter(noteId => noteId !== id);

    // Remove from URL index
    const newUrlIds = urlIds.filter(noteId => noteId !== id);

    await this.safeRemove(noteKey);

    const updates: Record<string, unknown> = {
      [STORAGE_KEYS.NOTE_INDEX]: newIndex
    };

    if (newUrlIds.length === 0) {
      await this.safeRemove(urlKey);
    } else {
      updates[urlKey] = newUrlIds;
    }
    await this.safeSet(updates);
  }
   // ==============================
  // DELETE SELECTED - update structure and split to methods
  // ==============================
  static async clearSelected(noteIds: string[]): Promise<void> {
  if (!noteIds || noteIds.length === 0) {
    return;
  }

  const idsToRemove = new Set(noteIds);

  // 1️⃣ Fetch current global index
  const noteIndex = await this.safeGet<string[]>(STORAGE_KEYS.NOTE_INDEX,[]);

  // 2️⃣ Filter global index
  const updatedIndex = noteIndex.filter(id => !idsToRemove.has(id));

  // 3️⃣ Fetch all selected notes to determine their URLs
  const noteKeys = noteIds.map(id => this.getNoteKey(id));
  const notesMap = await this.safeGet<Record<string, Note | undefined>>(noteKeys,{});

  // 4️⃣ Group IDs by URL
  const urlToIdsMap = new Map<string, string[]>();

  for (const note of Object.values(notesMap)) {
    if (!note) continue;

    const urlKey = this.getUrlKey(note.pageURL);

    if (!urlToIdsMap.has(urlKey)) {
      urlToIdsMap.set(urlKey, []);
    }

    urlToIdsMap.get(urlKey)!.push(note.id);
  }

  // 5️⃣ Update each affected URL index
  const updates: Record<string, unknown> = {
    [STORAGE_KEYS.NOTE_INDEX]: updatedIndex
  };

  for (const [urlKey, _ids] of urlToIdsMap.entries()) {
    const existingUrlIds = await this.safeGet<string[]>(urlKey, []);

    const filteredUrlIds = existingUrlIds.filter(
      id => !idsToRemove.has(id)
    );

    if (filteredUrlIds.length === 0) {
      // Remove entire URL key if empty
      await this.safeRemove(urlKey);
    } else {
      updates[urlKey] = filteredUrlIds;
    }
  }

  // 6️⃣ Remove note_<id> keys
  await Promise.all(
    noteIds.map(id => this.safeRemove(this.getNoteKey(id)))
  );

  // 7️⃣ Persist updated indexes
  await this.safeSet(updates);
}

/**
 * DEV ONLY
 * 
 * Completely clears all note-related storage.
 * Removes:
 * - All note_<id> keys
 * - All notes_<urlKey> keys
 * - noteIndex
 * 
 * ⚠️ Should never be exposed to production UI.
 */
private static async clearAll(): Promise<void> {
  try {
    // 1️⃣ Get all keys from storage
    const allStorage = await chrome.storage.local.get(null);
    const allKeys = Object.keys(allStorage);

    // 2️⃣ Filter only keys related to notes
    const keysToRemove = allKeys.filter(key =>
      key === STORAGE_KEYS.NOTE_INDEX ||
      key.startsWith(STORAGE_KEYS.NOTE_PREFIX) ||
      key.startsWith(STORAGE_KEYS.NOTES_BY_URL_PREFIX)
    );

    if (keysToRemove.length === 0) {
      return;
    }

    // 3️⃣ Batch remove (much faster than removing one-by-one)
    await chrome.storage.local.remove(keysToRemove);

    console.warn("DEV: All notes storage cleared.");
  } catch (error) {
    console.error("DEV: Failed to clear all notes storage.", error);
    throw error;
  }
}
static async devClearAll(): Promise<void> {
 if (import.meta.env.MODE !== "development") {
  throw new Error("Not allowed outside development.");
}

  return this.clearAll();
}

}