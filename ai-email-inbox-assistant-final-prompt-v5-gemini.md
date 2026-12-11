# AI Email Inbox Assistant — Final Build Prompt (v5, Next.js Monolith Stack, Gemini API)

I want you to build a complete hackathon-ready project called:

**"AI Email Inbox Assistant"**

IMPORTANT: Before writing or modifying code, inspect the entire existing project structure and understand what is already implemented. Do NOT unnecessarily delete, rewrite, or replace working code.

The goal is a polished AI-powered email productivity assistant that connects to Gmail, understands threaded conversations, extracts tasks and deadlines, tracks the user's own commitments, detects conflicts, drafts context-aware replies, and lets the user **ask a chat copilot to find or reply to emails in natural language instead of searching manually** — with every AI action explainable and every irreversible action gated behind explicit user confirmation. It must be deployable as a single unit, reliable under demo conditions, and never fail live in front of judges.

---

## 1. CORE PRODUCT IDEA

The user connects their Gmail account (or loads demo data). The application retrieves threads and displays them in a modern inbox interface. For every important thread, the system:

1. Understands the complete conversation context.
2. Generates a concise thread summary.
3. Classifies thread priority (HIGH / MEDIUM / LOW).
4. Extracts actionable tasks and deadlines.
5. Tracks commitments the user made in their own replies, flagging ones at risk of being broken.
6. Detects conflicting asks within a thread (e.g. two different deadlines from two people).
7. Maintains task status, kept separate from AI-extracted data so reanalysis never overwrites user decisions.
8. Prevents duplicate task extraction on repeated processing.
9. Shows a diff of what changed in its understanding after each new message.
10. Explains every summary/priority/task by linking to the source sentence(s) it came from.
11. Generates a context-aware reply draft, tone-matched to the sender.
12. Lets the user edit/regenerate the draft.
13. Lets the user **ask the Inbox Copilot chat** to find an email, summarize what's pending, or draft a reply in natural language — instantly, without manual searching.
14. NEVER automatically sends, deletes, archives, or forwards email — only sends when the user explicitly clicks **Send**, whether that draft came from the thread view or from chat.

---

## 2. TECH STACK (finalized — single-deploy monolith)

| Layer | Choice | Risk it removes |
|---|---|---|
| Framework | **Next.js (App Router) + TypeScript** | One deploy target, one URL, no frontend/backend sync problem |
| Styling | **Tailwind CSS + shadcn/ui** | UI-building time — polished components without a designer |
| API | **Next.js Route Handlers** (`app/api/**/route.ts`) — not a separate Express service | Integration/deployment complexity, CORS config, duplicated auth logic |
| ORM | **Prisma** | Type-safe queries, migrations, seed script built in |
| Database | **SQLite** (via Prisma), file-based, ships with the repo | External DB signup/provisioning risk during crunch time — zero moving parts to keep alive on demo day |
| AI | **Google Gemini API** (`@google/generative-ai`), structured JSON output, **calls split by concern** (extraction call vs. chat/tool-use call, never one giant prompt doing both) — chosen because it has a free tier, removing API cost as a demo/build risk | Unreliable free-text parsing, state corruption from a single overloaded prompt, and API billing risk during the hackathon |
| Auth | Google OAuth 2.0 via `google-auth-library`, handled in Route Handlers | — |
| Deployment | **Vercel** (single project, frontend + API routes together) + a seed script | Live-demo failure risk from multi-service deploys |
| Observability | `/api/health` route, structured logging, in-UI processing metrics panel | — |
| API Specs | Swagger via `swagger-jsdoc`, served from a Route Handler (or a lightweight OpenAPI JSON route if Swagger UI is awkward in Next.js) | — |

**Architecture:**

```
Browser
   |
   | HTTPS
   v
Next.js App (Vercel — single deployment)
   |
   +---- App Router pages/components (React + Tailwind + shadcn)
   |
   +---- Route Handlers (app/api/**)
             |
             +---- Prisma ORM ---- SQLite (threads, tasks, commitments,
             |                              drafts, chat sessions)
             |
             +---- Gmail API (OAuth 2.0; callback handled by a Route Handler)
             |
             +---- Google Gemini API
                     +-- Call A: Structured extraction
                     |     (summary / priority / tasks / deadlines /
                     |      commitments / conflicts — strict JSON schema
                     |      via Gemini's `responseSchema` / function calling)
                     +-- Call B: Copilot chat (function calling)
                           (search_threads, get_thread, list_tasks,
                            list_commitments_at_risk, draft_reply —
                            NO send_email tool exists)
```

Everything — UI, API, DB access, AI calls, OAuth — runs inside one Next.js application, deployed as one Vercel project. No separate backend service, no cross-origin calls, no second hosting provider to keep alive. No microservices, no Kubernetes, no Redis — the async job/caching needs are handled in-process (content hashing + a status field on each record), not via an external queue.

**Note on SQLite + Vercel:** Vercel's serverless functions are ephemeral per-invocation. If write persistence across requests becomes unreliable in production, switch the Prisma datasource to a Vercel-native Postgres option (e.g. Neon, which integrates directly with Vercel) — this is a one-line `schema.prisma` change and does not affect any application code. Verify this early (Phase 1), not on demo day.

**Note on Gemini model choice:** default to a fast, free-tier-eligible model (e.g. `gemini-1.5-flash` or the current equivalent flash-tier model) for both Call A and Call B to keep latency low and stay within free-tier rate limits; do not default to a Pro-tier model unless the free tier proves insufficient for demo reliability.

---

## 3. FIRST STEP: INSPECT THE PROJECT

Inspect all files first — existing pages, API routes, Prisma schema, dependencies, UI components, any existing Gmail/Gemini integration. Do not duplicate existing functionality. Produce a short implementation plan before writing code.

---

## 4. DEMO-DAY RELIABILITY (build first, not last)

1. **Demo mode must work fully offline**, with pre-cached AI outputs for every demo thread and pre-scripted chat responses for the demo queries you plan to show live. Real Gemini calls (extraction and chat) are the "Re-analyze" / live path — a bonus, not the default demo path.
2. **The app must be deployed to Vercel** at a public URL, with a one-command local fallback (`npx prisma migrate dev && npx prisma db seed && npm run dev`).
3. **AI analysis and chat responses must be asynchronous**, with visible loading/typing states — never block the UI thread.
4. **Rate-limit and timeout every Gemini call** (extraction and chat), with graceful fallback if it fails or exceeds ~5s — chat should say "I couldn't reach the AI service, try again" rather than hang. Also handle Gemini free-tier rate-limit (429) responses explicitly with a backoff/fallback path, since the free tier is quota-limited.
5. **OAuth tokens must be revocable** via a disconnect flow.
6. Confirm SQLite write persistence on Vercel during Phase 1 (see §2 note) before building anything on top of it.

---

## 5. NOVEL FEATURES (differentiators)

### 5.1 Commitment Tracker
Extracts promises the user made in their own replies, stores as `Commitment` records with deadlines, flags at-risk ones via panel + badge.

### 5.2 Thread Diff View
Versioned analysis; git-diff-style panel showing what changed after each new message.

### 5.3 Explainability Strip
Every AI-derived field links to the source message + text span; hovering a task highlights the originating sentence.

### 5.4 Conflict Radar
Detects contradictory requests across a thread and surfaces a "Conflict detected" banner.

### 5.5 Per-Contact Tone Mirror
Builds a lightweight tone profile per sender and drafts replies matched to that relationship.

### 5.6 Processing / Observability Panel
Per-thread strip: AI call latency, token count, confidence, cache hit/skip, dedup hits.

### 5.7 Confidence Gating
Low-confidence AI output is stored as `NEEDS_CONFIRMATION` instead of auto-persisted.

### 5.8 Inbox Copilot Chat (headline feature)
A chat panel (persistent, accessible from anywhere in the app) where the user types natural-language requests instead of searching or clicking through the inbox. Examples:

- *"Find the email about the project report"* → returns a clickable thread card, jumps straight to it.
- *"What's overdue?"* → lists at-risk commitments and HIGH priority tasks.
- *"Reply to the invoice email saying I'll pay by Friday"* → generates a draft in the Draft panel, ready to review — **does not send**.
- *"Summarize everything from my manager this week"* → aggregates and summarizes matching threads.

**How it works technically (Call B, kept separate from Call A):**
1. User message → `POST /api/chat` with conversation history.
2. Route handler sends the message to Gemini with **function calling enabled**, exposing a fixed toolset that maps 1:1 onto existing internal query functions (the same functions the REST-style routes use — no duplicated logic):
   - `search_threads(query, sender?, dateRange?)`
   - `get_thread(threadId)`
   - `list_tasks(status?, priority?)`
   - `list_commitments_at_risk()`
   - `draft_reply(threadId, intent)`
3. Gemini selects the right function + arguments; the route handler executes it via Prisma.
4. Result is returned to Gemini for a natural-language reply, and separately returned to the frontend as structured data (thread card, task list, or a draft).
5. Frontend renders the reply inline plus an actionable card/link — clicking it jumps into the real thread view, or opens the draft with the same `[Edit] [Regenerate] [Send]` controls as everywhere else.

**Non-negotiable safety rule:** the copilot can call `draft_reply` but has **no `send_email` function at all** — sending is only ever possible from the reviewed draft panel via explicit user click, identical to the rest of the app (§17). This keeps the "AI never sends automatically" guarantee true everywhere, including chat, at the architecture level, not just as a rule someone has to remember.

---

## 6. MAIN USER FLOW

1. User opens the app → first-run empty state offers **Connect Gmail** or **Load Demo Inbox**.
2. Route handlers retrieve/load threads → stores in SQLite via Prisma.
3. Gemini (Call A) processes each thread asynchronously (summary, priority, tasks, deadlines, commitments, conflicts, draft) with a visible loading state.
4. UI displays: subject, sender, participants, latest message, summary, priority, tasks, deadlines, commitments at risk, suggested response, diff-since-last-analysis, explainability links.
5. User opens a thread → sees the full conversation with source highlights and conflict banner if applicable.
6. **Or**, at any point, the user opens the **Copilot Chat** panel (Call B) and asks a question or requests a reply — gets an answer or a draft in seconds instead of navigating.
7. User edits/regenerates any draft (from thread view or chat).
8. Only when the user clicks **Send** does the app send via Gmail.
9. User can disconnect Gmail at any time, revoking tokens and deleting stored data.

---

## 7. GMAIL INTEGRATION

Official Gmail API + Google OAuth 2.0 only, handled entirely in Route Handlers. Secrets via environment variables. Start with `gmail.readonly`; add `gmail.send` only once read flow works — never `gmail.modify`. Polling for sync. UI states clearly: *"AI drafts replies, but never sends them automatically — including from chat."*

---

## 8. EMAIL THREAD HANDLING

Use Gmail's `threadId`/`messageId`. Example:

```
Msg 1 (Manager): "Please prepare the project report."
Msg 2 (User):    "Sure, I'll prepare it."           → Commitment logged
Msg 3 (Manager): "Please include testing results."
Msg 4 (Manager): "I need it by Friday."
```

AI result: Summary, Priority HIGH, Tasks (Prepare report, Include testing results), Deadline Friday, Commitment tracked, tone-matched suggested reply. Same thread should also be **findable and repliable via chat**: *"reply to my manager about the report saying I'll have it by Friday with testing results"* → drafts correctly using the same context.

---

## 9. SIMULATED / DEMO MODE

**"Load Demo Inbox"** button, seeded via a Prisma seed script (`prisma/seed.ts`, run with `npx prisma db seed`). Include demo threads: Project Report, Client Meeting, Team Presentation, Invoice Follow-up, Internship/Job Application, Product Launch, Team Task Assignment. Include:
- One evolving thread (§14) with pre-cached AI output at each stage.
- One thread with a genuine scheduling conflict (Conflict Radar demo).
- One thread with a low-confidence extraction (Confidence Gating demo).
- A **pre-scripted chat demo script** — 3-4 known-good queries with pinned responses, so the copilot demo never depends on a live, unpredictable Gemini call in front of judges.

---

## 10. AI PROCESSING — CALL A: STRUCTURED EXTRACTION

Dedicated AI service module (e.g. `lib/ai/extract.ts`) — no scattered calls inside route handlers. Cache by content hash (skip reprocessing unchanged messages). Enforce a timeout and fallback to last-known-good analysis on failure. Use the Gemini API with a strict JSON schema (Gemini's `responseMimeType: "application/json"` + `responseSchema`, or function-calling-style structured output) — validate the shape before saving, never trust it blindly.

```json
{
  "summary": "...",
  "priority": "HIGH",
  "tasks": [
    { "title": "...", "description": "...", "deadline": "...", "status": "PENDING",
      "sourceMessageId": "...", "sourceSpan": [start, end], "confidence": 0.0 }
  ],
  "commitments": [
    { "text": "...", "deadline": "...", "sourceMessageId": "...", "atRisk": false }
  ],
  "importantDates": [],
  "conflicts": [
    { "description": "...", "conflictingMessageIds": ["...", "..."] }
  ],
  "suggestedReply": "...",
  "toneProfileUsed": "formal | casual | neutral",
  "confidence": 0.0
}
```

Below-threshold output routes to `NEEDS_CONFIRMATION`.

---

## 11. AI PROCESSING — CALL B: COPILOT CHAT (FUNCTION CALLING)

Separate module (e.g. `lib/ai/chat.ts`) — same Gemini client, distinct responsibility, never merged into the same prompt as extraction. Fixed, small, code-defined toolset declared via Gemini's function-calling `tools` config (do not let the model invent arbitrary actions):

```json
[
  { "name": "search_threads", "parameters": { "query": "string", "sender": "string?", "dateRange": "string?" } },
  { "name": "get_thread", "parameters": { "threadId": "string" } },
  { "name": "list_tasks", "parameters": { "status": "string?", "priority": "string?" } },
  { "name": "list_commitments_at_risk", "parameters": {} },
  { "name": "draft_reply", "parameters": { "threadId": "string", "intent": "string" } }
]
```

Rules:
- No `send_email` function exists in this layer — physically impossible for chat to trigger a send.
- Every function call executes against the same Prisma query functions used elsewhere — no duplicate business logic.
- Log every chat turn (message, function called, arguments, result, latency) to `ProcessingLog` for the observability panel.
- If no function clearly matches, respond conversationally without a false-positive action, and suggest what it can help with.

---

## 12. PRIVACY & DATA HANDLING

Store minimum necessary email fields. Implement disconnect/delete: revoke OAuth tokens and delete stored thread/message/chat data on request. Never expose OAuth tokens to the client — Route Handlers hold and use them server-side only, never returned in API responses.

---

## 13. PRIORITY, TASK, AND DEADLINE RULES

Priority from context, not keywords alone. Task status: `PENDING`, `IN_PROGRESS`, `COMPLETED`, `CANCELLED`, `NEEDS_CONFIRMATION`, editable from UI. Deadlines normalized where possible, original text preserved when uncertain, never invented.

---

## 14. TASK STATE MANAGEMENT — AI-DERIVED vs USER-CONTROLLED

```
Analysis (AI-derived, versioned, replaceable on reprocess)
        |
        v
Task (user-controlled: status/edits — never silently overwritten)
```

Versioned analysis rows feed the diff view. User-set `COMPLETED` status survives reanalysis. Chat-generated drafts are stored identically to thread-view drafts — no separate, less-governed path.

---

## 15. DEMO SCENARIO — THE EVOLVING THREAD

Subject: **Project Report Submission**

```
Msg 1: "Please prepare the project report for this week's review."
  → Priority MEDIUM · Task: Prepare project report

Msg 2: "Please also include the latest testing results."
  → Task added: Include testing results · Diff: +1 task

Msg 3: "I need the final version by Friday."
  → Priority MEDIUM → HIGH · Deadline: Friday · Diff: priority + deadline change

Msg 4: "After I review it, send it to the client."
  → Task added: Send report to client · Does NOT send anything automatically
```

**Chat demo beat immediately after:** user types *"reply to the project report email"* into the copilot → it finds the thread via `search_threads`, calls `draft_reply`, and returns: *"Sure, I'll include the latest testing results and have the final report ready for your review by Friday."* — landing in the same reviewable draft panel.

---

## 16. PROCESSING PIPELINE

```
Email arrives → identify thread → fetch conversation → check contentHash (skip if unchanged)
→ normalize content → mark PROCESSING → Call A (structured extraction, or timeout → fallback)
→ validate → confidence gate → dedupe tasks → diff vs previous version → persist → mark DONE

Chat message → POST /api/chat → Call B (function calling) → function executed via Prisma query fn
→ result formatted as natural-language reply + structured card/draft → logged → returned
```

No external queue — status tracked via a field on the record (`PENDING` / `PROCESSING` / `DONE` / `FAILED`), polled by the frontend.

---

## 17. USER CONTROL / SAFETY (non-negotiable)

AI (extraction or chat) may: read, analyze, summarize, extract, classify, detect conflicts, generate drafts, answer questions about inbox state.
AI must NOT, ever, from any entry point including chat: send, delete, archive, or forward email automatically.

```
AI Draft (from thread view OR chat) → User reviews → [Edit | Regenerate] → User clicks Send → Gmail API
```

Never: `AI Draft → Automatically Send`.

---

## 18. DATABASE DESIGN (SQLite via Prisma)

```prisma
model User          { id String @id @default(cuid()); email String @unique; name String?
                       googleAccountId String?; createdAt DateTime @default(now()) }

model EmailThread   { id String @id @default(cuid()); gmailThreadId String @unique
                       subject String; participants String; lastMessageAt DateTime
                       createdAt DateTime @default(now()); updatedAt DateTime @updatedAt }

model EmailMessage  { id String @id @default(cuid()); gmailMessageId String @unique
                       threadId String; sender String; recipients String; subject String
                       body String; contentHash String; receivedAt DateTime
                       processedAt DateTime? }

model Analysis      { id String @id @default(cuid()); threadId String; version Int
                       summary String; priority String; confidence Float
                       createdAt DateTime @default(now()) }

model Task          { id String @id @default(cuid()); threadId String; analysisId String
                       title String; description String?; deadline String?; status String
                       sourceMessageId String?; sourceSpanStart Int?; sourceSpanEnd Int?
                       createdAt DateTime @default(now()); updatedAt DateTime @updatedAt }

model Commitment    { id String @id @default(cuid()); threadId String; text String
                       deadline String?; sourceMessageId String?; atRisk Boolean @default(false)
                       createdAt DateTime @default(now()) }

model Conflict      { id String @id @default(cuid()); threadId String; analysisId String
                       description String; conflictingMessageIds String
                       createdAt DateTime @default(now()) }

model Draft         { id String @id @default(cuid()); threadId String; content String
                       toneProfileUsed String?; origin String  // "thread" | "chat"
                       createdAt DateTime @default(now()); updatedAt DateTime @updatedAt }

model ChatSession   { id String @id @default(cuid()); userId String
                       createdAt DateTime @default(now()) }

model ChatMessage   { id String @id @default(cuid()); sessionId String; role String
                       content String; toolCalled String?; toolArgs String?
                       createdAt DateTime @default(now()) }

model ProcessingLog { id String @id @default(cuid()); gmailMessageId String?
                       chatMessageId String?; processedAt DateTime @default(now())
                       status String; latencyMs Int; tokenCount Int?; cacheHit Boolean }
```

Unique constraints on `gmailMessageId` (both `EmailMessage` and dedup checks) enforce idempotent processing. `npx prisma migrate dev` for schema; `prisma/seed.ts` + `npx prisma db seed` for demo data.

---

## 19. FRONTEND UI (App Router + Tailwind + shadcn/ui)

```
-----------------------------------------------------------------
| AI Email Assistant                                     Profile |
-----------------------------------------------------------------
| Sidebar       | Inbox / Thread       | AI Panel     | Copilot  |
|               |                      |              | Chat     |
| Inbox         | Email list           | Summary      | (docked  |
| Important     |                      | Priority     | or       |
| Tasks         | Thread details       | Tasks        | slide-   |
| Commitments   | (source highlights)  | Deadlines    | over     |
| Drafts        |                      | Conflicts    | panel)   |
| Diff Log      |                      | AI Reply     |          |
-----------------------------------------------------------------
```

Use shadcn/ui components (Card, Badge, Sheet for the chat slide-over, Skeleton for loading states, Toast for notifications) to move fast without building primitives from scratch.

Copilot Chat panel:
- Persistent entry point (docked sidebar panel or a `Sheet` triggered by a floating button) — accessible from any route.
- Typing/loading indicator while a function call is in flight.
- Responses render as: plain text, a clickable thread-result card, a task/commitment list, or a draft card with `[Edit] [Regenerate] [Send]`.
- Clicking a thread-result card navigates straight into the real thread view via Next.js routing (`router.push`).

Other requirements: first-run empty state; notification badges for at-risk commitments/new HIGH priority; pagination on thread list; loading/empty/error states everywhere (shadcn `Skeleton`/`Alert`); basic accessibility (semantic HTML, contrast).

AI Reply UI (identical whether sourced from thread view or chat):
```
AI Suggested Reply (tone: formal)
-----------------------------------------
Sure, I'll include the testing results
and submit the project report by Friday.
-----------------------------------------
[ Regenerate ] [ Edit ] [ Send ]
"Review this AI-generated response before sending."
```

Observability panel: per-thread AND per-chat-turn latency/tokens/confidence/cache-hit strip.

---

## 20. GMAIL CONNECTION STATUS

Not connected → "Connect Gmail" · Connected → "Gmail Connected ✓" · Syncing → "Syncing emails..." · Success → "Last synced 2 minutes ago" · Error → "Unable to sync Gmail" · Disconnect always visible once connected.

---

## 21. API DESIGN (Next.js Route Handlers)

```
GET   /api/threads
GET   /api/threads/[threadId]
GET   /api/threads/[threadId]/messages
POST  /api/threads/[threadId]/analyze
GET   /api/threads/[threadId]/diff?fromVersion=&toVersion=
GET   /api/tasks
PATCH /api/tasks/[taskId]/status
GET   /api/commitments
GET   /api/commitments/at-risk
GET   /api/drafts
POST  /api/threads/[threadId]/draft
PATCH /api/drafts/[draftId]
POST  /api/gmail/connect
GET   /api/gmail/callback
POST  /api/gmail/sync
POST  /api/gmail/send
POST  /api/gmail/disconnect
GET   /api/threads/[threadId]/observability

POST  /api/chat                     (send a message, get a reply + structured result)
GET   /api/chat/sessions/[id]       (retrieve chat history)

GET   /api/health
GET   /api/docs                     (OpenAPI JSON or Swagger UI)
```

Each maps to `app/api/.../route.ts` with named exports (`GET`, `POST`, `PATCH`). Correct HTTP status codes, request validation (e.g. Zod), useful error responses.

---

## 22. ERROR HANDLING

Handle Gmail API failure, OAuth failure, expired/revoked token, Gemini API failure/timeout/rate-limit (both calls), invalid/malformed AI JSON, DB failure, network failure, empty body, missing deadline, duplicate email/task, missing thread, unauthorized requests, and **unrecognized chat intent** (respond gracefully, don't guess an action). Never crash the app on one bad email or one bad chat turn — wrap route handler logic in consistent try/catch with typed error responses. Structured logs (Pino/Winston) without leaking secrets.

---

## 23. SECURITY

Environment variables only: `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GEMINI_API_KEY`, `DATABASE_URL`. `.env` in `.gitignore`. No stored passwords. Minimum Gmail scopes. Route Handlers hold all tokens server-side — never returned to the client. Single-origin app (no CORS surface to misconfigure, since frontend and API share one deployment). Chat toolset is fixed and code-defined — the model cannot call anything outside the declared five functions, and `send_email` is never among them.

---

## 24. DEPLOYMENT

- **Vercel** — one project, one deploy, frontend and API routes together.
- Set `GEMINI_API_KEY`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `DATABASE_URL` in Vercel project settings.
- Google OAuth redirect URI set to the deployed app's `/api/gmail/callback`.
- Confirm SQLite persistence works as expected on Vercel (§2 note); fall back to a Vercel-native Postgres (Neon) via a one-line Prisma datasource change if not.
- Local fallback: `npx prisma migrate dev && npx prisma db seed && npm run dev` — no Docker required for SQLite.

---

## 25. OBSERVABILITY & DOCS

`/api/health` (DB connectivity + uptime), OpenAPI/Swagger docs at `/api/docs`, structured logging, per-thread and per-chat-turn observability panel in the UI sourced from `ProcessingLog`.

---

## 26. TESTING

Minimum tests: thread grouping, task extraction, duplicate prevention, task status preservation across reanalysis, priority classification, draft generation, Gmail message parsing, API validation, diff generation correctness, confidence-gate routing, commitment-at-risk flagging, **and**:
- Chat correctly routes a "find email" query to `search_threads` and returns the right thread.
- Chat correctly routes a "reply to X" query to `draft_reply` and produces an editable draft — and confirm no code path in the chat layer can call Gmail's send API directly.
- Chat gracefully handles an unmatched/ambiguous query without fabricating an action.
- Gemini timeout or rate-limit (either call) → falls back gracefully, UI doesn't hang.
- SQLite write persists correctly across two sequential requests in the deployed Vercel environment.

---

## 27. BUILD PRIORITY ORDER

1. Confirm SQLite-on-Vercel persistence (or switch to Neon) — retire this risk immediately
2. Demo-mode reliability: seeded data, pre-cached AI output, pre-scripted chat responses, one-command setup
3. Thread handling + core AI analysis (Call A: summary, priority, tasks, deadlines)
4. Duplicate prevention
5. AI-derived vs user-controlled state separation + versioning
6. AI reply generation with explicit send gate
7. Diff view
8. Confidence gating
9. Commitment tracker
10. Deploy to Vercel — early, to retire demo-day risk
11. **Inbox Copilot Chat** (Call B: function calling), draft-only, no send tool
12. Gmail OAuth read integration
13. Gmail send with explicit user action
14. Explainability strip
15. Conflict radar
16. Tone mirror
17. Observability panel + docs + health check (extend to cover chat)
18. UI polish: empty states, notification badges, pagination, accessibility
19. Tests

Do not sacrifice items 1–13 to build 14–19 — chat is a headline differentiator, but only after the core pipeline and deployment are solid.

---

## 28. ACCEPTANCE CRITERIA

- [ ] App deployed to Vercel and reachable at a public URL; DB writes confirmed persistent.
- [ ] Demo Inbox loads fully offline with pre-cached AI results and pre-scripted chat answers.
- [ ] AI analysis and chat responses run asynchronously with visible loading states.
- [ ] Threads display with full context; commitment tracker, conflict radar, diff view, and explainability strip all functional.
- [ ] Tasks stored via Prisma/SQLite; statuses changeable; dedup works; user-set status survives reanalysis.
- [ ] Low-confidence output routes to NEEDS_CONFIRMATION.
- [ ] Drafts (from thread view or chat) editable, regenerable, tone-matched; AI never auto-sends from any entry point.
- [ ] **Copilot Chat**: can find a specific email by natural-language query, can generate a reply draft on request, can answer "what's overdue," and has zero code path to sending an email directly.
- [ ] Gmail OAuth connects; sync via polling; explicit user Send works; disconnect revokes/deletes data.
- [ ] Errors handled gracefully everywhere, including unrecognized chat intents and Gemini rate-limit responses; secrets via env vars only.
- [ ] `/api/health` and `/api/docs` live; observability panel covers both thread analysis and chat turns.
- [ ] First-run empty state, notification badges, pagination, basic accessibility in place.
- [ ] Core tests pass, including the three new chat-specific tests and the SQLite persistence test.

---

## 29. FINAL REQUIREMENT

Don't just create files and assume it works. Install dependencies, run `npx prisma migrate dev` and `npx prisma db seed`, build the app (`npm run build`), run tests, deploy to Vercel, verify the deployed URL end-to-end (including chat), verify demo mode works fully offline, verify Gmail OAuth against the deployed redirect URI, and verify the full pipeline including dedup, confidence gating, timeout fallback, and chat function calling.

At the end, report:
1. What was implemented
2. Project structure
3. How to configure environment variables (local and Vercel)
4. How to run locally (`npx prisma migrate dev`, `npx prisma db seed`, `npm run dev`)
5. How to configure Gmail OAuth and the Gemini API for both local and deployed environments
6. The deployed Vercel URL
7. How to load demo data (evolving-thread, conflict, low-confidence, and chat demo scenarios)
8. How to test the complete workflow end-to-end, including the copilot chat
9. Any remaining limitations, including the outcome of the SQLite-on-Vercel persistence check and any Gemini free-tier rate-limit constraints observed

Do not claim something is implemented if it is not actually working.

Start by inspecting the existing project.
