import type { Note } from "../models/Note";
import { NoteLocalStorage } from "../storage/noteLocalStorage";
import { NoteMapper } from "../mappers/noteMapper";
import type { DetailsNoteDto } from "../../shared/dtos/detailsNoteDto";
import type { AppNoteDto } from "../../shared/dtos/appNoteDto";
import type { PopupNoteDto } from "../../shared/dtos/popupNoteDto";
import { createNote } from "../factories/noteFactory";
import { normalizeUrl } from "../../shared/utilities/urlUtility";
import { ValidationError } from "../../shared/errors/ValidationError";
import { DuplicateNoteError } from "../../shared/errors/DuplicateNoteError";
import type { CreateNoteInputDto } from "../../shared/dtos/creteNoteInputDto";
import type { UpdateNoteInputDto } from "../../shared/dtos/updateNoteInputDto";

export class NoteService {

  // ==============================
  // Utilities
  // ==============================
// URL normalization CHANGE: nomalized url for byUrl methods and original for notes. 
  /**
   * Basic validation for creating/updating notes.
   */
  private static validateNoteInput(note: Partial<Note>): void {

    if (!note.content || note.content.trim().length === 0) {
      throw new ValidationError("Note content cannot be empty.");
    }
 /**
   * Basic validation for creating/updating notes.
   
    if (!note.pageURL||note.pageURL.trim().length === 0) {
      throw new ValidationError("Note must have a page URL.");
    }
      */
  }

  /**
   * Simple duplicate prevention by checking same content on same URL.
   */
  private static async isDuplicate(content: string, pageURL: string): Promise<boolean> {
    const existingNotes = await NoteLocalStorage.getByUrl(pageURL);

    return existingNotes.some(note => note.content.trim() === content.trim());
  }

  // ==============================
  // CREATE
  // ==============================

  static async create(noteInput: CreateNoteInputDto): Promise<DetailsNoteDto> {
    this.validateNoteInput(noteInput);

  
    const normalizedUrl = normalizeUrl(noteInput.pageURL?? "");
    
    const isDuplicate = await this.isDuplicate(noteInput.content,normalizedUrl);

    if (isDuplicate) {
      throw new DuplicateNoteError(noteInput.content,"Note with same content already exists for this URL.");
    }

    const note: Note = createNote({
      content: noteInput.content,
      pageURL: noteInput.pageURL?? "", // Store original URL in note, but use normalized for indexing
      scrollPosition: noteInput.scrollPosition ?? 0,
      annotation: noteInput.annotation,
      tags: noteInput.tags
    });
   
    await NoteLocalStorage.create(note);

    return NoteMapper.toDetailsDto(note);
  }

  // ==============================
  // READ - Popup & App Latest
  // ==============================

  static async listLatestPopup(limit = 10): Promise<PopupNoteDto[]> {
    const notes = await NoteLocalStorage.getLatest(limit);

    console.log("Fetched latest notes for popup:", notes);
    return notes
      .map(note => NoteMapper.toPopupDto(note))??[];
  }
  static async listLatestApp(limit = 10): Promise<AppNoteDto[]> {
    const notes = await NoteLocalStorage.getLatest(limit);

    return notes
      .map(note => NoteMapper.toAppDto(note))??[];
  }

  // ==============================
  // READ - Full App List
  // ==============================

  static async listAll(options?: {
    sortBy?: "createdAt" | "updatedAt" | "title";
    order?: "asc" | "desc";
    search?: string;
    tags?: string[];
  }): Promise<AppNoteDto[]> {

    let notes = await NoteLocalStorage.getAll();

    // -------- SEARCH --------
    if (options?.search) {
      const query = options.search.toLowerCase();

      notes = notes.filter(note =>
        note.title.toLowerCase().includes(query) ||
        note.content.toLowerCase().includes(query)
      );
    }

    // -------- TAG FILTER --------
    if (options?.tags && options.tags.length > 0) {
      notes = notes.filter(note =>
        options.tags!.every(tag => note.tags?.includes(tag))
      );
    }

    // -------- SORT --------
    const sortBy = options?.sortBy ?? "updatedAt";
    const order = options?.order ?? "desc";

    notes.sort((a, b) => {
      let comparison = 0;

      if (sortBy === "title") {
        comparison = a.title.localeCompare(b.title);
      } else {
        comparison = (a[sortBy] ?? 0) - (b[sortBy] ?? 0);
      }

      return order === "asc" ? comparison : -comparison;
    });

    return notes.map(note => NoteMapper.toAppDto(note));
  }

  // ==============================
  // READ - By URL ( App& Popup)
  // ==============================

  static async listByUrlApp(url: string): Promise<AppNoteDto[]> {
    const normalizedUrl = normalizeUrl(url);
    const notes = await NoteLocalStorage.getByUrl(normalizedUrl);

    return notes
      .sort((a, b) => b.updatedAt - a.updatedAt)
      .map(note => NoteMapper.toAppDto(note));
  }
  static async listByUrlPopup(url: string): Promise<PopupNoteDto[]> {
    const normalizedUrl = normalizeUrl(url);
    const notes = await NoteLocalStorage.getByUrl(normalizedUrl);

    return notes
      .sort((a, b) => b.updatedAt - a.updatedAt)
      .map(note => NoteMapper.toPopupDto(note));
  }

  // ==============================
  // READ - Details
  // ==============================

  static async getDetails(id: string): Promise<DetailsNoteDto | null> {
    if (!id) return null;

    const note = await NoteLocalStorage.getById(id);
    if (!note) return null;

    return NoteMapper.toDetailsDto(note);
  }

  // ==============================
  // UPDATE
  // ==============================

  static async update(updatedInput: UpdateNoteInputDto): Promise<DetailsNoteDto> {
    this.validateNoteInput(updatedInput);

    console.log("Updating note STORAGE", updatedInput);
    const existing = await NoteLocalStorage.getById(updatedInput.id);
    if (!existing) {
      throw new Error("Note not found.");
    }

    const normalizedUrl = normalizeUrl(updatedInput.pageURL?? existing.pageURL);

    const now = Date.now();

    // Handle URL change
    const urlChanged = existing.pageURL !== normalizedUrl;

    const updatedNote: Note = {
      ...existing,
      ...updatedInput,
      pageURL: existing.pageURL, // Keep original URL in note, but use normalized for indexing
      updatedAt: now
    };

    await NoteLocalStorage.update(updatedNote);

    // If URL changed, move note between URL indexes
    if (urlChanged) {
      await NoteLocalStorage.delete(existing.id);
      await NoteLocalStorage.create(updatedNote);
    }

    return NoteMapper.toDetailsDto(updatedNote);
  }

  // ==============================
  // DELETE
  // ==============================

  static async delete(id: string): Promise<void> {
    if (!id) return;

    await NoteLocalStorage.delete(id);
  }

  static async deleteMultiple(ids: string[]): Promise<void> {
    if (!ids || ids.length === 0) return;

    await NoteLocalStorage.clearSelected(ids);
  }
}