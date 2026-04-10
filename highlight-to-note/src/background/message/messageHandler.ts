import type { AppNoteDto } from "../../shared/dtos/appNoteDto";
import type { CreateNoteInputDto } from "../../shared/dtos/creteNoteInputDto";
import type { DetailsNoteDto } from "../../shared/dtos/detailsNoteDto";
import type { PopupNoteDto } from "../../shared/dtos/popupNoteDto";
import type { UpdateNoteInputDto } from "../../shared/dtos/updateNoteInputDto";
import { NoteService } from "../service/noteService";
import { handleErrors } from "./HandleMessageErrors";
import type { MessageRequest } from "./messageRequest";
import type { MessageResponse } from "./messageResponse";
import { MessageType } from "./messageType";
/**
 * Central message router.
 *
 * Responsibilities:
 * - Receive chrome.runtime messages
 * - Call NoteService
 * - Convert service errors → safe responses
 *
 * Important:
 * This layer is the ONLY place that knows about chrome.runtime messaging.
 */

export class MessageHandler {
  /**
   * Entry point used by background.ts
   */
  static async handle(
    request: MessageRequest,
    sendResponse: (response: MessageResponse<any>) => void
  ): Promise<void> {
    try {
      switch (request.type) {
        /**
         * CREATE NOTE
         */
        case MessageType.NOTE_CREATE: {
          const input = request.payload as CreateNoteInputDto;

          const result: DetailsNoteDto = await NoteService.create(input);

          sendResponse({
            success: true,
            data: result
          });

          return;
        }

        /**
         * UPDATE NOTE
         */
        case MessageType.NOTE_UPDATE: {
          const input = request.payload as UpdateNoteInputDto;

          
          const result: DetailsNoteDto = await NoteService.update(input);

          sendResponse({
            success: true,
            data: result
          });

          return;
        }

        /**
         * DELETE SINGLE NOTE
         */
        case MessageType.NOTE_DELETE: {
          const id = request.payload as string;

          await NoteService.delete(id);

          sendResponse({ success: true });

          return;
        }

        /**
         * DELETE MULTIPLE NOTES
         */
        case MessageType.NOTE_DELETE_MULTIPLE: {
          const ids = request.payload as string[];

          await NoteService.deleteMultiple(ids);

          sendResponse({ success: true });

          return;
        }

        /**
         * GET NOTE BY ID
         */
        case MessageType.NOTE_GET_DETAILS: {
          const id = request.payload as string;

          const result = await NoteService.getDetails(id);

          sendResponse({
            success: true,
            data: result
          });

          return;
        }

        /**
         * LIST LATEST NOTES (POPUP)
         */
        case MessageType.NOTE_LIST_LATEST_POPUP: {
          console.log("Handling request for latest notes for popup...");
          const result: PopupNoteDto[] =
            await NoteService.listLatestPopup();

          sendResponse({
            success: true,
            data: result
          });

          return;
        }

        /**
         * LIST LATEST NOTES (APP)
         */
        case MessageType.NOTE_LIST_LATEST_APP: {
          const result: AppNoteDto[] =
            await NoteService.listLatestApp();

          sendResponse({
            success: true,
            data: result
          });

          return;
        }

        /**
         * LIST ALL NOTES (APP VIEW ONLY)
         */
        case MessageType.NOTE_LIST_ALL: {
          const result: AppNoteDto[] = await NoteService.listAll();

          sendResponse({
            success: true,
            data: result
          });

          return;
        }

        /**
         * LIST NOTES BY URL (POPUP)
         */
        case MessageType.NOTE_LIST_BY_URL_POPUP: {
          const url = request.payload as string;

          const result: PopupNoteDto[] =
            await NoteService.listByUrlPopup(url);

          sendResponse({
            success: true,
            data: result
          });

          return;
        }

        /**
         * LIST NOTES BY URL (APP)
         */
        case MessageType.NOTE_LIST_BY_URL_APP: {
          const url = request.payload as string;

          const result: AppNoteDto[] =
            await NoteService.listByUrlApp(url);

          sendResponse({
            success: true,
            data: result
          });

          return;
        }

        /**
         * Unknown message
         */
        default:
          sendResponse({
            success: false,
            error: "Unknown message type"
          });
      }
    } catch (error) {
      /**
       * Centralized error handling.
       * Converts typed service errors into safe messages.
       */
      const response = handleErrors(error);

      sendResponse(response);
    }
  }
}