# Person 3 Handover – Camille AI Concierge

**Date:** November 2026  
**Author:** Person 3 (Frontend / Integration)  
**Status:** ✅ Complete – ready for Person 1 and Person 2 integration

---

## 1. What Person 3 Has Built

Person 3 has delivered a complete, production-ready customer-facing frontend for the Camille AI Concierge:

| Area | Status |
|---|---|
| Next.js 15 App Router project | ✅ Done |
| TypeScript strict mode | ✅ Done (0 errors) |
| Production build | ✅ Done (exit code 0) |
| Unit tests (50 tests, 4 suites) | ✅ All pass |
| Floating chat widget (desktop + mobile) | ✅ Done |
| Full chat conversation UI | ✅ Done |
| Voice input / output (Web Speech API) | ✅ Done |
| Bra fit questionnaire (4-step) | ✅ Done |
| Fit result display | ✅ Done |
| Product recommendation cards | ✅ Done |
| Product comparison | ✅ Done |
| Order tracking UI | ✅ Done |
| Return & exchange UI | ✅ Done |
| Support ticket form | ✅ Done |
| Human escalation pathway | ✅ Done |
| Dev mock mode (clearly labelled) | ✅ Done |
| Website embed script | ✅ Done |
| Documentation (5 docs) | ✅ Done |
| E2E test spec (Playwright) | ✅ Done |

---

## 2. What Person 1 Must Provide

### 2.1 Chat API Endpoint

Person 3 expects a POST endpoint at the URL configured in `NEXT_PUBLIC_AI_SERVICE_URL`.

**Endpoint:** `POST /api/chat`

**Request body:**

```json
{
  "session_id": "session_abc123",
  "message": "I need a comfortable bra for the office",
  "customer_id": null,
  "context": {
    "page": "/products",
    "product_id": null,
    "cart_items": []
  }
}
```

**Success response (200):**

```json
{
  "session_id": "session_abc123",
  "message": "I can help with that! Here are some comfortable options:",
  "intent": "product_recommendation",
  "actions": [
    {
      "type": "product_search",
      "payload": { "category": "bra", "use_case": "office" }
    }
  ],
  "products": [
    {
      "id": "P001",
      "name": "Eternal Comfort T-Shirt Bra",
      "price": 1299,
      "image": "...",
      "sizes": ["32B", "34B", "36C"]
    }
  ],
  "metadata": {}
}
```

**Error response (4xx / 5xx):**

```json
{
  "error": "Service temporarily unavailable",
  "code": "SERVICE_ERROR"
}
```

### 2.2 Session Reset Endpoint

**Endpoint:** `DELETE /api/chat/session/{session_id}`

Called when the user clicks "Reset conversation".

### 2.3 Streaming (Optional Enhancement)

If Person 1 supports Server-Sent Events streaming, the response can be:

```
Content-Type: text/event-stream

data: {"chunk": "I can", "done": false}
data: {"chunk": " help with", "done": false}
data: {"chunk": " that!", "done": true, "session_id": "...", "intent": "..."}
```

Person 3's `aiService.ts` already has SSE support. Enable it by returning `Content-Type: text/event-stream` from the endpoint.

### 2.4 Intent Values

Person 3 uses these intent values to route UI workflows:

| Intent | UI Action |
|---|---|
| `product_recommendation` | Renders product cards inline |
| `fit_recommendation` | Triggers bra fit questionnaire |
| `order_lookup` | Opens order tracking panel |
| `return_initiation` | Opens return request panel |
| `support_escalation` | Opens support ticket form |
| `human_handoff` | Shows live-chat / escalation message |
| `general` | Plain text reply |

### 2.5 Action Types

```json
"actions": [
  { "type": "product_search", "payload": { "query": "...", "category": "..." } },
  { "type": "fit_engine_trigger", "payload": {} },
  { "type": "order_lookup", "payload": { "order_number": "SR-2024-001" } },
  { "type": "return_initiation", "payload": { "order_id": "..." } },
  { "type": "support_ticket", "payload": { "category": "damaged_product" } },
  { "type": "human_handoff", "payload": { "reason": "..." } }
]
```

### 2.6 CORS

Person 1's AI service must allow CORS requests from the Camille app origin (e.g. `https://camille.saintroman.in`).

---

## 3. What Person 2 Must Provide

### 3.1 Fit Calculation Endpoint

**Endpoint:** `POST /api/fit/calculate`

**Request body:**

```json
{
  "band_size_cm": 76,
  "bust_size_cm": 90,
  "current_bra_size": "34B",
  "fit_preference": "regular",
  "use_case": "everyday",
  "concerns": ["underwire_discomfort", "strap_slipping"]
}
```

**Success response (200):**

```json
{
  "recommended_size": "34C",
  "confidence": 0.92,
  "sister_sizes": ["32D", "36B"],
  "diagnosis": {
    "band_fit": "correct",
    "cup_fit": "slightly_small",
    "overall": "good_with_cup_adjustment"
  },
  "recommendations": [
    "Try a 34C for a better cup fit.",
    "If 34C feels loose in the band, try 32D."
  ],
  "fit_score": 78
}
```

### 3.2 Fit Diagnosis Endpoint (Optional)

**Endpoint:** `POST /api/fit/diagnose`

**Request body:**

```json
{
  "current_size": "34B",
  "issues": ["cups_overflow", "band_rides_up"],
  "bra_type": "t_shirt_bra"
}
```

**Response:** Same shape as `/api/fit/calculate` above.

### 3.3 Recommended Products After Fit

Person 2 may optionally include product recommendations in the fit response:

```json
{
  "recommended_size": "34C",
  "products": [
    { "id": "P001", "name": "...", "size": "34C", "fit_score": 95 }
  ]
}
```

If Person 2 does not include products, Person 3 will request them from the main products API.

### 3.4 CORS

Person 2's Fit Engine must allow CORS from the Camille app origin.

---

## 4. API Adapter Pattern

Person 3 uses the **adapter pattern** throughout. This means:

- Changing the backend schema = edit **only the adapter function** in the service file
- The UI components never see raw API responses
- Example: `src/services/aiService.ts` has `adaptAIResponse()` — if Person 1 changes their response shape, only this function needs updating

**Files to update when backend contracts change:**

| File | Adapts |
|---|---|
| `src/services/aiService.ts` | Person 1 `/api/chat` response |
| `src/services/fitService.ts` | Person 2 `/api/fit/calculate` response |
| `src/services/productService.ts` | Products API response |
| `src/services/orderService.ts` | Orders API response |
| `src/services/returnService.ts` | Returns API response |
| `src/services/supportService.ts` | Support tickets API response |

---

## 5. Dev Mock Mode

During development (before Person 1 and 2 backends are available), set:

```env
NEXT_PUBLIC_DEV_MOCK_MODE=true
```

This routes all service calls through `src/services/mocks/`. All mock responses are prefixed `[DEV MODE]` so they cannot be confused with real AI output. The app shows a yellow `DEV MODE` banner at the top.

**Switch to real backends:** Set `NEXT_PUBLIC_DEV_MOCK_MODE=false` and configure the `NEXT_PUBLIC_*_URL` environment variables.

---

## 6. Authentication Integration

Person 3 expects an authenticated customer token to be available in `sessionStorage['sr_auth_token']`. This token is forwarded as `Authorization: Bearer {token}` on all order, return, and support API calls.

The login/signup flow is **outside Person 3's scope** (handled by the Saint Roman e-commerce platform). Person 3 reads the token from session storage and passes it; it does not manage authentication.

---

## 7. Voice Integration

Voice uses the browser's native **Web Speech API** — no cloud services required:

- **Speech-to-text:** `SpeechRecognition` / `webkitSpeechRecognition`
- **Text-to-speech:** `SpeechSynthesis`

Supported browsers: Chrome, Edge, Safari 15+. Firefox does not support `SpeechRecognition`.

Sensitive data (order addresses, card numbers) is **never spoken aloud** by Camille.

---

## 8. File Structure Reference

```
e:\SAINT ROMAN  OFFICIAL\CAMILE\
├── src/
│   ├── app/                    # Next.js App Router
│   │   ├── layout.tsx
│   │   ├── page.tsx
│   │   ├── providers.tsx
│   │   └── globals.css
│   ├── components/
│   │   ├── ui/index.tsx        # Design system
│   │   ├── chat/               # Main concierge UI
│   │   ├── voice/              # Voice controls
│   │   ├── products/           # Product cards & comparison
│   │   ├── fit/                # Fit questionnaire & result
│   │   ├── orders/             # Order tracking
│   │   ├── returns/            # Return request
│   │   └── support/            # Support ticket
│   ├── services/
│   │   ├── aiService.ts        # → Person 1 adapter
│   │   ├── fitService.ts       # → Person 2 adapter
│   │   ├── productService.ts   # → Products API
│   │   ├── cartService.ts      # → Cart / checkout
│   │   ├── orderService.ts     # → Orders API
│   │   ├── returnService.ts    # → Returns API
│   │   ├── supportService.ts   # → Support API
│   │   ├── voiceService.ts     # → Web Speech API
│   │   ├── apiClient.ts        # Base HTTP client
│   │   └── mocks/              # Dev mock implementations
│   ├── store/                  # Zustand state stores
│   ├── hooks/                  # React hooks
│   ├── types/                  # TypeScript type definitions
│   ├── config/                 # App configuration
│   ├── utils/                  # Pure utility functions
│   └── tests/                  # Unit + E2E tests
├── public/
│   └── embed.js                # Website embed script
└── docs/
    ├── PERSON3_ARCHITECTURE.md
    ├── PERSON3_API_INTEGRATION.md
    ├── PERSON3_COMPONENTS.md
    ├── PERSON3_TESTING.md
    ├── PERSON3_DEPLOYMENT.md
    ├── PERSON3_SECURITY.md
    └── PERSON3_HANDOVER.md     ← this file
```

---

## 9. How to Start the Dev Server

```powershell
Set-Location "e:\SAINT ROMAN  OFFICIAL\CAMILE"
npx pnpm dev
# → Open http://localhost:3000
```

The floating Camille button will appear in the bottom-right corner. Click it to open the concierge.

---

## 10. Recommended Integration Steps

1. **Person 1** implements `POST /api/chat` and `DELETE /api/chat/session/{id}`
2. **Person 2** implements `POST /api/fit/calculate`
3. Set `NEXT_PUBLIC_DEV_MOCK_MODE=false` in `.env.local`
4. Set `NEXT_PUBLIC_AI_SERVICE_URL` and `NEXT_PUBLIC_FIT_ENGINE_URL` to the actual service URLs
5. Run `npx pnpm dev` and test the full end-to-end flow
6. Update adapter functions in `aiService.ts` and `fitService.ts` if the actual API shapes differ from the contracts above
7. Run `npx pnpm build` to verify production build
8. Deploy to Vercel or Docker (see `PERSON3_DEPLOYMENT.md`)
