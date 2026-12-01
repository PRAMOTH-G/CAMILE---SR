# Person 3 – Camille AI Concierge: Testing Guide

> **Framework:** Vitest + jsdom (unit) · Playwright (E2E)  
> **Coverage target:** ≥ 70% statements on `src/services/`, `src/store/`, `src/utils/`

---

## 1. Quick Start

```powershell
# From project root
Set-Location "e:\SAINT ROMAN  OFFICIAL\CAMILE"

# Run all unit tests (single pass, no watch)
npx pnpm test --run

# Run tests in watch mode (development)
npx pnpm test

# Run with coverage report
npx pnpm test --coverage --run
```

---

## 2. Test Stack

| Tool | Version | Role |
|---|---|---|
| Vitest | ^2.1 | Unit test runner |
| jsdom | (via vitest) | DOM environment for React hooks |
| @testing-library/react | ^16 | Component rendering |
| @testing-library/jest-dom | ^6 | Custom matchers |
| @testing-library/user-event | ^14 | User interaction simulation |
| Playwright | ^1.49 | E2E browser tests |

---

## 3. Test Structure

```
src/tests/
├── setup.ts                    # Global test setup (mocks, jsdom config)
├── unit/
│   ├── utils.test.ts           # 22 tests – pure utility functions
│   ├── chatStore.test.ts       # 8 tests  – Zustand chat store
│   ├── fitStore.test.ts        # 8 tests  – Zustand fit store
│   └── mockServices.test.ts    # 12 tests – mock service integration
└── e2e/
    └── concierge.spec.ts       # 16 Playwright E2E tests
```

**Total unit tests:** 50 · **All passing** ✅

---

## 4. Unit Tests in Detail

### `utils.test.ts`

Tests pure functions from `src/utils/index.ts`:

- `cn()` – class merging (Tailwind)
- `formatCurrency()` – INR formatting
- `formatDate()` – relative date labels
- `generateId()` – unique ID generation
- `sanitizeText()` – XSS prevention
- `isValidEmail()` / `isValidPhone()` – validators
- `truncateText()` – string truncation
- `ORDER_STATUS_LABELS` – display label map

---

### `chatStore.test.ts`

Tests `src/store/chatStore.ts`:

- `addMessage()` appends correctly
- `setActiveWorkflow()` updates workflow state
- `setLoading()` toggles loading flag
- `clearMessages()` resets message list
- Welcome message is seeded on initialization
- Session ID is generated on initialization
- `panelState` transitions (closed → open → fullscreen)

---

### `fitStore.test.ts`

Tests `src/store/fitStore.ts`:

- `setMeasurements()` stores band/bust values
- `setPreferences()` stores fit preferences
- `setStep()` advances questionnaire steps
- `setConsent()` requires explicit consent before submit
- `submitMeasurements()` calls `fitService.calculateFit()`
- `submitMeasurements()` handles API error gracefully
- Result is stored in `fitStore.result` after success
- `reset()` clears all state

---

### `mockServices.test.ts`

Integration smoke-tests for all mock services:

- `mockAiService.sendChatMessage()` – returns session + message
- `mockAiService` – intent detection (fit, order)
- `mockFitService.calculateFit()` – returns recommended size
- `mockFitService` – returns alternative/sister sizes
- `mockProductService.searchProducts()` – returns array
- `mockProductService` – query filtering
- `mockProductService` – in-stock filtering
- `mockCartService.addToCart()` – updates cart total
- `mockOrderService.getOrder()` – lookup by order number
- `mockOrderService` – returns null for missing order

---

## 5. E2E Tests (Playwright)

E2E tests run against the **running dev server** (`http://localhost:3000`). They are **not** run by Vitest — use the Playwright CLI.

```powershell
# Install Playwright browsers (first time only)
npx pnpm exec playwright install --with-deps

# Run E2E tests (requires dev server running separately)
npx pnpm exec playwright test

# Run with UI mode (interactive)
npx pnpm exec playwright test --ui

# Run specific test file
npx pnpm exec playwright test src/tests/e2e/concierge.spec.ts
```

### E2E Scenarios Covered

1. Page loads and shows the Camille floating button
2. Clicking the button opens the chat panel
3. Chat panel renders the welcome message
4. Quick action buttons are visible
5. "Find My Bra Size" opens the fit questionnaire
6. "Track My Order" opens order tracker
7. "Returns & Exchanges" opens the return form
8. "Talk to Support" opens the support ticket form
9. User can type a message and send it
10. Enter key sends a message
11. Chat panel shows loading state while waiting for AI
12. Chat panel renders product card in conversation
13. Product card has size selector and add-to-cart button
14. Chat can be minimized
15. Chat can be reset / conversation cleared
16. Mobile viewport renders full-screen chat

---

## 6. Mock Mode in Tests

The test environment uses `NEXT_PUBLIC_DEV_MOCK_MODE=true` (set in `.env.local`).

All service files route to their mock counterparts automatically:

```ts
// src/services/aiService.ts (simplified)
const useMock = process.env.NEXT_PUBLIC_DEV_MOCK_MODE === 'true';

export async function sendChatMessage(...) {
  if (useMock) return mockAiService.sendChatMessage(...);
  return realApiClient.post('/api/chat', ...);
}
```

**Mock responses always include `[DEV MODE]` prefix in messages** so they cannot be confused with real AI output.

---

## 7. Setting Up the Test Environment

### Prerequisites

```powershell
# Node 18+ required
node --version

# Install dependencies (first time)
npx pnpm install
```

### Environment

Create `.env.local` with:

```env
NEXT_PUBLIC_DEV_MOCK_MODE=true
NEXT_PUBLIC_AI_SERVICE_URL=http://localhost:8000
NEXT_PUBLIC_FIT_ENGINE_URL=http://localhost:8001
```

---

## 8. Coverage Report

After running with `--coverage`, the HTML report is at:

```
coverage/index.html
```

Open in browser:

```powershell
Start-Process "e:\SAINT ROMAN  OFFICIAL\CAMILE\coverage\index.html"
```

**Coverage targets:**

| Path | Target |
|---|---|
| `src/utils/` | ≥ 90% |
| `src/store/` | ≥ 80% |
| `src/services/` | ≥ 70% |
| `src/hooks/` | ≥ 60% |
| `src/components/` | Smoke tests via E2E |

---

## 9. Adding New Tests

### Unit test pattern

```ts
// src/tests/unit/myFeature.test.ts
import { describe, it, expect, vi } from 'vitest';
import { myFunction } from '@/utils';

describe('myFunction', () => {
  it('does the expected thing', () => {
    expect(myFunction('input')).toBe('expected output');
  });
});
```

### E2E test pattern

```ts
// src/tests/e2e/myFlow.spec.ts
import { test, expect } from '@playwright/test';

test('user can complete flow', async ({ page }) => {
  await page.goto('http://localhost:3000');
  await page.click('[data-testid="camille-button"]');
  await expect(page.locator('[data-testid="chat-panel"]')).toBeVisible();
});
```

---

## 10. CI Considerations

For CI pipelines, run:

```bash
# Unit tests only (no browser required)
npx pnpm test --run

# Build check
npx pnpm build

# TypeScript check
npx pnpm typecheck

# E2E (requires running server)
npx pnpm exec playwright install --with-deps
npx pnpm build && npx pnpm start &
sleep 5
npx pnpm exec playwright test
```
