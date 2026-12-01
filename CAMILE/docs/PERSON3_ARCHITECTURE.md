# PERSON 3 – CAMILLE AI CONCIERGE
## Architecture Document

---

## 1. Overview

Camille is the customer-facing AI concierge and website integration module for Saint Roman, a premium Indian innerwear brand. It is built as a **Next.js 15 / React 19 / TypeScript** application.

The system is composed of three independently developed services:

| Person | Responsibility | Integration |
|---|---|---|
| **Person 1** | Generative AI · RAG · LLM · Intent recognition | `POST /api/chat` |
| **Person 2** | Hybrid Bra Fit Engine · Sizing algorithm | `POST /api/fit/calculate` |
| **Person 3** | Frontend · UI · API integration · Voice · Workflows | This module |

---

## 2. Technology Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 15 (App Router) |
| Language | TypeScript 5 (strict) |
| Styling | Tailwind CSS 3 + custom design tokens |
| State | Zustand 5 |
| Animation | Framer Motion |
| Forms | React Hook Form + Zod |
| Testing | Vitest + Playwright |
| Voice | Web Speech API (browser-native) |

---

## 3. Directory Structure

```
src/
├── app/                    # Next.js App Router pages
│   ├── layout.tsx          # Root layout with providers
│   ├── page.tsx            # Demo host page + ChatPanel embed
│   ├── globals.css         # Global styles + design tokens
│   └── providers.tsx       # Client-side Zustand + UI providers
│
├── components/
│   ├── chat/               # Chat UI components
│   │   ├── ChatPanel.tsx   # Main orchestrating component
│   │   ├── ChatHeader.tsx  # Header with controls
│   │   ├── ChatMessages.tsx# Message list + inline products
│   │   ├── ChatInput.tsx   # Text input + send + voice
│   │   ├── ChatBubble.tsx  # Individual message bubbles
│   │   ├── FloatingButton.tsx # Floating launcher
│   │   ├── QuickActions.tsx# Action shortcut buttons
│   │   └── TypingIndicator.tsx
│   │
│   ├── fit/                # Bra fitting workflow
│   │   ├── FitQuestionnaire.tsx
│   │   └── FitResult.tsx
│   │
│   ├── voice/
│   │   └── VoiceControls.tsx
│   │
│   ├── products/
│   │   ├── ProductCard.tsx
│   │   └── ProductComparison.tsx
│   │
│   ├── orders/
│   │   └── OrderTracker.tsx
│   │
│   ├── returns/
│   │   └── ReturnRequest.tsx
│   │
│   ├── support/
│   │   └── SupportTicketForm.tsx
│   │
│   └── ui/
│       └── index.tsx       # Design system: Button, Input, Badge, etc.
│
├── services/               # API integration layer
│   ├── aiService.ts        # → Person 1 AI service
│   ├── fitService.ts       # → Person 2 Fit Engine
│   ├── productService.ts   # → Commerce product API
│   ├── cartService.ts      # → Commerce cart API
│   ├── orderService.ts     # → Order management API
│   ├── returnService.ts    # → Returns & exchanges API
│   ├── supportService.ts   # → Support ticket API
│   ├── voiceService.ts     # → Browser Speech API
│   ├── apiClient.ts        # Base HTTP client with retry/auth
│   └── mocks/              # Development-only mock services
│
├── store/                  # Zustand state stores
│   ├── chatStore.ts
│   ├── cartStore.ts
│   ├── fitStore.ts
│   ├── voiceStore.ts
│   └── uiStore.ts
│
├── hooks/
│   ├── useChat.ts          # Chat interaction lifecycle
│   └── useVoice.ts         # Speech recognition + synthesis
│
├── types/index.ts          # Shared TypeScript interfaces
├── config/index.ts         # API URLs, feature flags, brand config
├── utils/index.ts          # Currency, dates, validation, sanitization
│
└── tests/
    ├── setup.ts
    ├── unit/               # Vitest unit tests
    └── e2e/                # Playwright end-to-end tests
```

---

## 4. Data Flow

```
Customer ──► ChatInput ──► useChat hook ──► aiService.ts ──► Person 1 API
                                     │
                                     ├──► fitService.ts   ──► Person 2 API
                                     │
                                     ├──► productService  ──► Commerce API
                                     │
                                     └──► ChatStore (Zustand) ──► ChatMessages UI
```

---

## 5. Adapter Pattern

All service files include a response adapter function that normalises the raw backend response into the frontend's TypeScript types. This means:

- If Person 1 or Person 2 change their response field names, **only the adapter function** needs to change — the UI remains identical.
- The UI always works with well-typed internal types.

---

## 6. Security Architecture

- Auth tokens stored in `sessionStorage` only (not `localStorage`)
- No sensitive data logged to console
- No body measurements stored client-side after session ends
- Backend is responsible for all authorization decisions
- File uploads validated (type + size) before submission
- XSS prevented via text rendering (no `dangerouslySetInnerHTML`)
- Ticket numbers, order details and return confirmations always from backend
- No hardcoded secrets in frontend code

---

## 7. Mock Mode Architecture

When `NEXT_PUBLIC_DEV_MOCK_MODE=true`:

```
aiService.ts ──► mockAiService.ts   (predictable, labelled responses)
fitService.ts ──► mockFitService.ts (clearly labelled mock sizes)
productService ──► mockProductService (sample catalogue)
orderService ──► mockCartService (demo orders)
```

Mock mode is **completely isolated** via the `FEATURES.devMockMode` flag. It is never active in production. The UI always clearly labels mock data with `[DEV MODE]`.
