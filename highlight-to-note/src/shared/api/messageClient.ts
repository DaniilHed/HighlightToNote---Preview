import type { MessageResponse } from "../../background/message/messageResponse";
import  { MessageType } from "../../background/message/messageType";
import type { AppNoteDto } from "../dtos/appNoteDto";
import type { CreateNoteInputDto } from "../dtos/creteNoteInputDto";
import type { DetailsNoteDto } from "../dtos/detailsNoteDto";
import type { PopupNoteDto } from "../dtos/popupNoteDto";
import type { UpdateNoteInputDto } from "../dtos/updateNoteInputDto";


 /**
 * Generic message sender.
 *
 * Provides:
 * - type safety
 * - centralized error handling
 * - reusable messaging logic
 */
async function sendMessage<T>(type: MessageType,payload?: unknown): Promise<T> {
  const response: MessageResponse<T> = await chrome.runtime.sendMessage({
    type,
    payload
  });

  /**
   * Handle message-level failures
   */
  if (!response) {
    throw new Error("No response from background script.");
  }

  /**
   * Handle service-level failures
   */
  if (!response.success) {
    throw new Error(response.error || "Unknown error occurred.");
  }

  return response.data as T;
}

/**
 * Typed API used by UI layers (popup/app).
 *
 * This is the ONLY API your frontend should use.
 *
 * Example usage:
 *
 * await noteApi.create(...)
 * await noteApi.listByUrlPopup(...)
 */
export const noteApi = {

  /**
   * Create note
   */
  async create(input: CreateNoteInputDto): Promise<DetailsNoteDto> {
    return sendMessage<DetailsNoteDto>(
      MessageType.NOTE_CREATE,
      input
    );
  },

  /**
   * Update note
   */
  async update(input: UpdateNoteInputDto): Promise<DetailsNoteDto> {
    console.log("API - Updating note with input:", input);
    return sendMessage<DetailsNoteDto>(
      MessageType.NOTE_UPDATE,
      input
    );
  },

  /**
   * Delete single note
   */
  async delete(noteId: string): Promise<void> {
    await sendMessage<void>(
      MessageType.NOTE_DELETE,
      noteId
    );
  },

  /**
   * Delete multiple notes
   */
  async deleteMultiple(noteIds: string[]): Promise<void> {
    await sendMessage<void>(
      MessageType.NOTE_DELETE_MULTIPLE,
      noteIds
    );
  },

  /**
   * Get note details   */
  async getDetails(noteId: string): Promise<DetailsNoteDto> {
    console.log("Requesting note details...");
    return sendMessage<DetailsNoteDto>(
      MessageType.NOTE_GET_DETAILS,
      noteId
    );
  },

  /**
   * Latest notes for popup
   */
  async listLatestPopup(): Promise<PopupNoteDto[]> {
    console.log("Requesting latest notes for popup...");
    
    return sendMessage<PopupNoteDto[]>(
      MessageType.NOTE_LIST_LATEST_POPUP
    );
  },

  /**
   * Latest notes for full app
   */
  async listLatestApp(): Promise<AppNoteDto[]> {
    return sendMessage<AppNoteDto[]>(
      MessageType.NOTE_LIST_LATEST_APP
    );
  },

  /**
   * Get all notes (App view)
   */
  async listAll(): Promise<AppNoteDto[]> {
    return sendMessage<AppNoteDto[]>(
      MessageType.NOTE_LIST_ALL
    );
  },

  /**
   * Get notes by URL (popup view)
   */
  async listByUrlPopup(url: string): Promise<PopupNoteDto[]> {
    return sendMessage<PopupNoteDto[]>(
      MessageType.NOTE_LIST_BY_URL_POPUP,
      url
    );
  },

  /**
   * Get notes by URL (full app)
   */
  async listByUrlApp(url: string): Promise<AppNoteDto[]> {
    return sendMessage<AppNoteDto[]>(
      MessageType.NOTE_LIST_BY_URL_APP,
      url
    );
  }
};