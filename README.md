# Highlight-to-Note Chrome Extension

A Chrome Extension built with **React, TypeScript, and Vite** that allows users to capture highlighted text from any webpage and store it as structured, searchable notes enriched with metadata such as URL, tags, timestamps, and scroll position. The extension is designed to function entirely offline using local storage, while maintaining high performance and scalability for large note collections.

##  Summary
This project demonstrates the design and implementation of a scalable, modular Chrome extension that combines modern frontend practices (**React + MVVM**) with a structured backend architecture inside the browser environment. It showcases strong separation of concerns, efficient data handling, and a user-focused experience for capturing and managing knowledge directly from the web.


## 🏗️ Architecture Overview
The project combines a modular **MVVM architecture** on the frontend with a **layered, MVC-inspired backend** structure implemented within the Chrome extension background service worker. This separation ensures maintainability, scalability, and clear responsibility boundaries across all parts of the system.



## 🔹 Backend (Background Script) — Layered MVC Design
The backend is built as a structured pipeline that mimics traditional server-side architecture, even though it runs inside a browser extension. Communication begins in the frontend through a typed API layer and flows through several clearly defined layers:

> **API** → **Message Handler** → **Service** → **Storage** → **chrome.storage.local**

* **The API layer (messageClient)** acts as a bridge between the UI and the background script using Chrome’s messaging system. It sends typed requests and receives structured responses (DTOs), ensuring consistency and type safety across the application.
* **Incoming requests are handled by the Message Handler**, which functions as a controller. It routes actions (such as create, update, delete, or fetch notes) to the appropriate service methods while keeping transport logic separate from business rules.
* **The Service layer** contains the core business logic of the application. It is responsible for validating input, managing note lifecycle operations, enriching notes with metadata, and maintaining relationships such as URL-based grouping. This layer is intentionally decoupled from the Chrome APIs to keep logic clean and testable.
* **The Storage layer** acts as a repository abstraction over `chrome.storage.local`. It provides structured access to stored data and implements an optimized per-note storage strategy. Each note is stored individually (`note_<id>`), alongside indexing structures (`noteIndex`, `notes_<url>`), enabling fast lookups, minimal write operations, and efficient filtering. This design allows the extension to scale to thousands of notes without degrading performance.


## Frontend — Modular MVVM Architecture
The frontend is structured using a feature-based modular architecture combined with the **MVVM (Model-View-ViewModel)** pattern implemented via React hooks.

At the top level, the application is divided into pages (e.g., popup or full app view), which are composed of independent modules such as notes, highlight handling, and search. Each module encapsulates its own components, hooks, and models, making the system easy to extend and maintain.

Within each module, React components act as the **View**, responsible only for rendering UI and handling user interaction. All logic and state management are delegated to custom hooks (**ViewModels**) such as `usePopupNotes`, `useNoteDetails`, and `useNoteEditor`. These hooks manage data fetching, editing state, and user actions while communicating with the backend through the API layer.

**This results in a clean and predictable data flow:**
`Component` → `ViewModel (hook)` → `API` → `Backend`

By separating UI from logic, the system ensures reusability, reduces complexity in components, and allows the same logic to be used across both popup and full application views.



## Core Modules
* **Highlight Module:** Handles text selection on web pages, displaying a floating action button and extracting contextual data such as selected text, page metadata, and scroll position.
* **Note Module:** Manages the full lifecycle of notes, including creation, editing with draft state, deletion, and structured viewing.
* **Search Module:** Enables filtering and discovery of notes based on content, tags, domains, or timestamps, supporting efficient navigation through large datasets.



## User Experience (Popup & Full App)
The extension provides a **context-aware popup interface** designed for quick access and interaction. When opened, it automatically detects the current page and displays notes related to that URL, allowing users to stay focused on their current context. A **“Smart Switch”** enables seamless toggling between page-specific notes and a global view of all notes.

Users can navigate from a list view into detailed note views, where they can perform real-time inline editing with draft state management, including save and cancel functionality. All changes are reflected instantly through the underlying ViewModel logic.

In addition to the popup, the architecture supports a more scalable **full application view**, enabling advanced features such as sorting, filtering, searching, and organizing notes into collections or folders. The system is designed to handle large volumes of notes while maintaining responsiveness and usability.



## Functionality
The extension implements full **CRUD operations** (Create, Read, Update, Delete) through a structured messaging API. Notes are created directly from highlighted text, enriched with metadata, and stored locally. Users can edit notes inline, add annotations, manage tags, and delete entries as needed. The system also includes real-time UI feedback, such as badge counters and dynamic updates, ensuring a responsive and intuitive experience.



## Privacy & Performance
All data is stored locally using `chrome.storage.local`, ensuring that **user information never leaves the device**. This privacy-first approach is combined with an optimized storage design that minimizes read/write overhead and supports offline usage. Performance is further enhanced through memoization, efficient state management, and selective data loading, allowing the application to scale without compromising speed.



