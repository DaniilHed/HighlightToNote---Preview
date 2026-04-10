export const STORAGE_KEYS = {
  NOTE_INDEX: "noteIndex",          // string[]
  NOTES_BY_URL_PREFIX: "notesUrl_",       //  string[]>
  NOTE_PREFIX: "note_"              // note_<id> → Note
} as const;
