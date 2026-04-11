# Highlight-to-Note Chrome Extension

A Chrome Extension built with **React, TypeScript, and Vite** that allows users to capture highlighted text from any webpage and store it as structured, searchable notes enriched with metadata such as URL, tags, timestamps, and scroll position. The extension is designed to function entirely offline using local storage, while maintaining high performance and scalability for large note collections.

This project demonstrates the design and implementation of a scalable, modular Chrome extension that combines modern frontend practices (**React + MVVM**) with a structured backend architecture inside the browser environment. It showcases strong separation of concerns, efficient data handling, and a user-focused experience for capturing and managing knowledge directly from the web.


## 🛠 Architecture Overview
The extension is designed as a layered, modular system that separates concerns across frontend, background logic, and storage, effectively bringing concepts from traditional web application architecture into the Chrome extension environment. It combines a frontend MVVM (Model-View-ViewModel) pattern with a backend pipeline inspired by MVC and service-oriented design, enabling clear data flow, maintainability, and scalability.

At a high level, the system operates across three main environments:
* **Content Script Layer** – runs inside web pages and handles user interaction with highlighted text
* **Frontend UI Layer (Popup / App)** – built with React, responsible for rendering and user interaction
* **Background Layer** – acts as the central processing unit, handling business logic and storage

These layers communicate through a message-based API, ensuring loose coupling and clear boundaries between execution contexts.



## 🔹 Backend (Background Script) — Layered MVC Design

The backend is implemented inside the **Chrome extension background service worker** and follows a **layered, MVC-inspired architecture** that mimics a traditional server environment. Despite running in-browser, it is designed as a structured pipeline with clear **separation of concerns**, enabling scalability, testability, and maintainability. This backend structure brings **server-grade System Design** into a client-side environment. By using a layered MVC approach, the project demonstrates high-level proficiency in **Type Safety**, **Scalable Data Modeling**, and **Clean Architecture** principles within the browser ecosystem.

### Architectural Pipeline
`API` → `Message Handler (Controller)` → `Service (Business Logic)` → `Storage (Repository)` → `chrome.storage.local`



### Communication & Control Layers
* **API Layer (messageClient):** Acts as a typed communication bridge between the frontend (popup/app/content scripts) and the background. It uses **Chrome messaging** (`chrome.runtime.sendMessage`) and enforces strict request/response contracts via **DTOs**, ensuring type safety and decoupling.
* **Message Handler (Controller):** Serves as the traffic controller. It routes incoming messages based on action types (e.g., `NOTE_CREATE`, `NOTE_UPDATE`), validates message structure, and ensures standardized error handling across the system.

### Core Business Logic (Service Layer)
The Service layer encapsulates all **domain rules** and business logic, handling complex operations away from the UI:
* **Validation:** Ensuring data integrity (e.g., preventing empty content or missing IDs).
* **Metadata Enrichment:** Automating timestamps, URL normalization, and tag processing.
* **Lifecycle Management:** Orchestrating the creation, updates, and deletion of notes.
* **Relationship Handling:** Managing how notes are grouped and indexed by URL.

 **Performance Optimization:** The service exposes context-specific methods. It returns lightweight `PopupNoteDto` objects for fast popup rendering, and rich `AppNoteDto` objects for the full application view.

### Data Transfer & Error Handling
* **DTOs (Data Transfer Objects):** Define strict input/output contracts. This prevents tight coupling between the storage models and the UI, allowing both to evolve independently without breaking the system.
* **Structured Error Handling:** Uses custom error classes (`ValidationError`, `NotFoundError`) to provide predictable feedback to the user and simplify debugging.

###  Optimized Storage Strategy (Repository)
The Storage layer acts as a **Repository abstraction** over `chrome.storage.local`. To handle large-scale note collections efficiently, it uses a multi-index strategy:
1. **Individual Storage:** Each note is stored as a unique key (`note_<id>`) to minimize write overhead.
2. **Global Indexing:** A `noteIndex` tracks the total collection.
3. **Fast Filtering:** URL-based indexes (`notes_<url>`) enable near-instant retrieval of page-specific notes.



## 🧩 Core Modules
* **Highlight Module:** Handles text selection on web pages, displaying a floating action button and extracting contextual data such as selected text, page metadata, and scroll position.
* **Note Module:** Manages the full lifecycle of notes, including creation, editing with draft state, deletion, and structured viewing.
* **Search Module:** Enables filtering and discovery of notes based on content, tags, domains, or timestamps, supporting efficient navigation through large datasets.



## 🔹 User Experience (Popup & Full App)
The extension provides a **context-aware popup interface** designed for quick access and interaction. When opened, it automatically detects the current page and displays notes related to that URL, allowing users to stay focused on their current context. A **“Smart Switch”** enables seamless toggling between page-specific notes and a global view of all notes.

Users can navigate from a list view into detailed note views, where they can perform real-time inline editing with draft state management, including save and cancel functionality. All changes are reflected instantly through the underlying ViewModel logic.

In addition to the popup, the architecture supports a more scalable **full application view**, enabling advanced features such as sorting, filtering, searching, and organizing notes into collections or folders. The system is designed to handle large volumes of notes while maintaining responsiveness and usability.



## 🔹 Functionality
The extension implements full **CRUD operations** (Create, Read, Update, Delete) through a structured messaging API. Notes are created directly from highlighted text, enriched with metadata, and stored locally. Users can edit notes inline, add annotations, manage tags, and delete entries as needed. The system also includes real-time UI feedback, such as badge counters and dynamic updates, ensuring a responsive and intuitive experience.



## 🔒 Privacy & Performance
All data is stored locally using `chrome.storage.local`, ensuring that **user information never leaves the device**. This privacy-first approach is combined with an optimized storage design that minimizes read/write overhead and supports offline usage. Performance is further enhanced through memoization, efficient state management, and selective data loading, allowing the application to scale without compromising speed.



