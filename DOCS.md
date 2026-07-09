# MoneyLogix Architecture Documentation

This document provides a comprehensive overview of the MoneyLogix architecture, including system flows, core components, and a file-by-file breakdown of both the backend and frontend.

## 1. High-Level Architecture
MoneyLogix is a full-stack AI-driven financial research assistant that aggregates real-time market data and synthesizes it into structured investment reports using Google's Gemini LLM. 

The system follows a modular, 3-tier architecture:
1. **Frontend (Presentation Layer)**: React + Zustand (State Management) + React Router. Communicates with the backend via REST API.
2. **Backend (Application Layer)**: Express + Node.js. Follows a layered architecture (Controllers → Orchestrator → Services → Providers/Repositories). Uses Dependency Injection (Awilix) for loose coupling.
3. **Data Layer**: MongoDB (Mongoose) for caching, session state, and history. External integrations (Alpha Vantage, NewsAPI) for live financial and news data.

---

## 2. Core Workflows

### 2.1 Research Execution Flow
When a user requests research for a stock (e.g., "TCS"):
1. **Frontend**: `useResearch` hook sets the UI to `LOADING`, navigates to `/research` immediately (showing `ResearchSkeleton`), and calls `api.startResearch()`.
2. **Controller**: `ResearchController.startResearch` receives the request and calls `ResearchOrchestrator.executeResearch()`.
3. **Orchestrator**:
    - **Caching**: Checks if the workspace is already cached.
    - **Intent & Planning**: Analyzes intent and plans the research execution.
    - **Data Retrieval**: Calls `CompanyService` and `NewsService` in parallel to fetch financials and news. 
    - **Evidence Building**: `EvidenceService` builds, deduplicates, and ranks raw data into "Evidence".
    - **Context Generation**: `ContextBuilder` formats the evidence for the LLM.
    - **AI Generation**: `PromptService` builds the prompt; `AnalysisService` calls Gemini API.
    - **Validation**: `ResponseValidator` ensures the LLM output matches the exact JSON schema required.
    - **Formatting**: `ResponseFormatter` transforms the validated JSON and raw data into a structured `ResearchWorkspaceDTO`.
    - **Persistence**: `SessionRepository` and `CacheRepository` save the session and cache the result.
4. **Frontend**: Receives the data, updates `useResearchStore`, and renders the UI components on `ResearchPage`.

---

## 3. Backend File Breakdown

### 📂 `src/` (Root)
* `index.ts` / `server.ts` / `app.ts` - Express app initialization, middleware setup, and server startup.

### 📂 `src/config/`
* `container.ts` - Configures Awilix dependency injection. Wires up all services, controllers, and repositories.
* `index.ts` - Loads and exports environment variables.

### 📂 `src/routes/`
* `index.ts` - Defines API routes (`/api/v1/research/start`, `/api/v1/session/history`, etc.) and maps them to Controller methods.

### 📂 `src/controllers/`
* `ResearchController.ts` - Handles HTTP request/response for research operations. Extracts params and delegates to the Orchestrator.
* `SessionController.ts` - Manages fetching user session history.
* `ReportController.ts` - Handles exporting data.

### 📂 `src/orchestrator/`
* `index.ts` - Contains `ResearchOrchestrator`. The "brain" of the backend that coordinates the entire 14-step AI research pipeline.

### 📂 `src/services/`
* `CompanyService.ts` - Fetches and caches company profiles and raw financial metrics from Alpha Vantage. Includes race-condition prevention (`inflightRaw` map).
* `NewsService.ts` - Fetches and caches news, performs sentiment analysis based on keywords.
* `AnalysisService.ts` - Calls the LLM Provider (Gemini) with generated prompts.
* `EvidenceService.ts` - Standardizes raw financial and news data into an intermediate "Evidence" format.
* `PromptService.ts` - Compiles system and user prompts with required JSON schemas.
* `SessionService.ts` - Manages logic around active sessions.

### 📂 `src/providers/` (External API Integrations)
* `AlphaVantageProvider.ts` - Makes HTTP calls to Alpha Vantage. Contains fallbacks (Stub data) when free limits are hit or unsupported Indian stocks are requested.
* `NewsProvider.ts` - Makes HTTP calls to NewsAPI. Modifies search queries (e.g., exact matches) to ensure highly relevant articles.
* `GeminiProvider.ts` - Integrates with the official `@google/genai` SDK.

### 📂 `src/repositories/` (Database Operations)
* `CacheRepository.ts` - Handles MongoDB-based temporary caching (TTL indexed) for API responses and workspaces.
* `SessionRepository.ts` - Saves and retrieves user conversation histories and research snapshots.

### 📂 `src/ai/` (AI Pipeline Utilities)
* `prompts/index.ts` - Contains the literal string templates and JSON schema definitions sent to Gemini.
* `parser/` - Intent and context building tools to format evidence for the LLM.
* `formatter/index.ts` - Formats the raw JSON output from the LLM into DTOs that the frontend expects.
* `validator/` - Ensures the AI output strictly adheres to the requested schema.

---

## 4. Frontend File Breakdown

### 📂 `src/` (Root)
* `main.tsx` / `App.tsx` - React DOM initialization and global routing setup (`react-router-dom`).
* `index.css` - Global CSS styles, CSS variables (design system tokens), and utility classes.

### 📂 `src/pages/`
* `HomePage.tsx` - The landing screen. Contains the main search bar and trending tickers. Uses `useResearch` hook to initiate generation.
* `ResearchPage.tsx` - The main dashboard that renders once research is complete. Lays out components like the Financial Grid, News Timeline, and AI Assistant. Uses `ResearchSkeleton` for dynamic loading state.
* `ComparePage.tsx` - Dedicated route for running A/B comparisons between two tickers.

### 📂 `src/components/`
* **Research Widgets**:
  * `FinancialOverview.tsx` - Displays metrics (P/E, ROE, etc.) in a structured grid layout.
  * `NewsTimeline.tsx` - Renders a scrollable list of recent news articles with sentiment badges.
  * `AIConversation.tsx` - The interactive chat interface for follow-up questions. 
  * `ResearchSkeleton.tsx` - The dynamic loading screen with cycling text animations.
  * `BullBearAnalysis.tsx` / `RiskCards.tsx` - Visual representations of the AI's analysis.

### 📂 `src/hooks/`
* `useResearch.ts` - React hook that triggers the research flow, controls loading state in Zustand, handles route navigation, and calls the API service.
* `useComparison.ts` - React hook for executing A/B comparison requests.
* `useFollowUp.ts` - Hook to interact with the LLM via the chat interface (`AIConversation.tsx`).

### 📂 `src/store/`
* `index.ts` - Zustand state store. Holds the globally accessible `workspace` data, UI states (`loading`, `mode`, `theme`), and error messages.

### 📂 `src/services/`
* `api.ts` - Axios-based API client. Centralizes all HTTP requests made from the React app to the Express backend.

---

## Summary
The MoneyLogix architecture is explicitly designed to isolate concerns:
- **Providers** know how to talk to APIs.
- **Services** know how to cache and process that data.
- **The Orchestrator** knows the sequence of events.
- **The LLM (Gemini)** acts purely as a synthesizer, constrained by strict schemas and grounded exclusively in the evidence built by the backend.
