# Person 3 – Camille AI Concierge: Component Reference

> **Last updated:** November 2026  
> **Framework:** Next.js 15 App Router + React 19 + TypeScript strict

---

## 1. Design System & UI Components

### `src/components/ui/index.tsx`

The shared design-system module. All components implement the Saint Roman brand palette (warm ivory / champagne / dark brown).

---

#### `Button`

```tsx
<Button
  variant="primary" | "secondary" | "ghost" | "danger"
  size="sm" | "md" | "lg"
  loading={false}
  disabled={false}
  onClick={() => void}
>
  Label
</Button>
```

| Prop | Type | Default | Description |
|---|---|---|---|
| `variant` | `string` | `"primary"` | Visual style |
| `size` | `string` | `"md"` | Height & padding |
| `loading` | `boolean` | `false` | Shows spinner, disables interaction |
| `disabled` | `boolean` | `false` | Native disabled |

---

#### `Input`

```tsx
<Input
  label="Email"
  error="Required"
  placeholder="Enter your email"
  value={value}
  onChange={handler}
/>
```

Wraps a native `<input>`. Renders label above and error text below.

---

#### `TextArea`

Same props as `Input` plus:

| Prop | Type | Default |
|---|---|---|
| `rows` | `number` | `3` |
| `maxLength` | `number` | — |

---

#### `Badge`

```tsx
<Badge variant="default" | "success" | "warning" | "error" | "info">
  In Stock
</Badge>
```

---

#### `Spinner`

```tsx
<Spinner size="sm" | "md" | "lg" color="#7D5A32" />
```

---

#### `Avatar`

```tsx
<Avatar name="Camille" size="sm" | "md" | "lg" />
```

Renders brand-colored initials circle. No external image dependency.

---

#### `Modal`

```tsx
<Modal
  isOpen={boolean}
  onClose={() => void}
  title="Confirm Action"
  size="sm" | "md" | "lg"
>
  {children}
</Modal>
```

Keyboard accessible (Escape closes). Traps focus. Renders via React Portal.

---

#### `Select`

```tsx
<Select
  label="Category"
  options={[{ value: 'bra', label: 'Bra' }]}
  value={value}
  onChange={handler}
  error="Required"
/>
```

---

#### `ProgressBar`

```tsx
<ProgressBar value={75} max={100} label="Step 3 of 4" />
```

---

#### `ToastContainer`

Renders at application root via `src/app/providers.tsx`. Consumes `uiStore.toasts`. Do not render it twice.

---

#### `EmptyState`

```tsx
<EmptyState
  icon={<Icon />}
  title="No products found"
  description="Try a different search"
  action={<Button>Browse all</Button>}
/>
```

---

#### `DevModeBanner`

Renders a fixed top banner when `NEXT_PUBLIC_DEV_MOCK_MODE=true`. Never renders in production. No props required.

---

## 2. Chat Components

### `src/components/chat/FloatingButton.tsx`

The entry-point for the concierge. Renders a branded circular button fixed to the bottom-right corner on desktop, and bottom-right on mobile.

**Props:** None. Reads state from `uiStore`.

**Accessibility:** `aria-label="Open Camille AI Concierge"`, keyboard focusable, `role="button"`.

---

### `src/components/chat/ChatPanel.tsx`

**Main orchestrator component.** Conditionally renders child workflows based on `chatStore.activeWorkflow`.

**Sizing:**
- Desktop: `420px` wide, `600px` tall floating panel
- Mobile: full-screen (100vw × 100dvh)
- Full-screen mode: 90vw × 90vh

**Workflow routing:**

| `activeWorkflow` | Rendered Component |
|---|---|
| `null` | `<ChatMessages>` + `<ChatInput>` |
| `"fit_questionnaire"` | `<FitQuestionnaire>` |
| `"fit_result"` | `<FitResult>` |
| `"order_tracking"` | `<OrderTracker>` |
| `"return_request"` | `<ReturnRequest>` |
| `"support_ticket"` | `<SupportTicketForm>` |

**Props:** None. All state via Zustand stores.

---

### `src/components/chat/ChatHeader.tsx`

Renders the header bar of the chat panel.

```tsx
// Rendered internally by ChatPanel – no direct props
```

**Controls:** Minimize, Expand (toggle full-screen), Close, Reset conversation.

---

### `src/components/chat/QuickActions.tsx`

Renders the initial quick-action pill buttons when the conversation is empty.

| Button | Action |
|---|---|
| Find My Bra Size | Sets `activeWorkflow = 'fit_questionnaire'` |
| Find Everyday Comfort | Sends preset message to AI |
| Explore Products | Sends preset message to AI |
| Track My Order | Sets `activeWorkflow = 'order_tracking'` |
| Returns & Exchanges | Sets `activeWorkflow = 'return_request'` |
| Talk to Support | Sets `activeWorkflow = 'support_ticket'` |

---

### `src/components/chat/ChatMessages.tsx`

Scrollable message list. Auto-scrolls to latest message.

Renders each message as:
- `<ChatBubble>` for `text` type
- `<StreamingBubble>` for `streaming` type
- Inline product carousel for `product_recommendations` type
- Loading skeleton for `loading` type

**Ref:** Accepts `messagesEndRef` from parent for scroll-to-bottom.

---

### `src/components/chat/ChatBubble.tsx`

```tsx
<ChatBubble message={ChatMessage} />
```

| `message.role` | Side | Background |
|---|---|---|
| `user` | Right | Brand brown |
| `assistant` | Left | Warm ivory |
| `system` | Centered | Muted |

Renders Markdown content safely. Timestamps are `aria-label` on the bubble container.

---

### `src/components/chat/TypingIndicator.tsx`

Animated three-dot indicator. Renders only when `chatStore.isLoading` is `true`.

---

### `src/components/chat/ChatInput.tsx`

```tsx
// Props: none — wired to useChat hook
```

**Keyboard:** Enter = send, Shift+Enter = new line.

**Controls:** Text area, voice button (shows `VoiceControls`), send button, character count.

**Validation:** Empty messages are rejected; messages over 500 chars show warning.

---

## 3. Voice Components

### `src/components/voice/VoiceControls.tsx`

```tsx
<VoiceControls mode="compact" | "full" />
```

| Mode | Description |
|---|---|
| `compact` | Microphone icon button only (used inside ChatInput) |
| `full` | Full voice overlay with status text and waveform |

Reads from `voiceStore`. Never auto-reads sensitive personal data (order addresses, card info).

---

## 4. Product Components

### `src/components/products/ProductCard.tsx`

```tsx
<ProductCard
  product={Product}
  onAddToCart={(product, size, color) => void}
  onViewDetails={(product) => void}
  compact={false}
/>
```

| Feature | Detail |
|---|---|
| Size selector | Buttons per `product.variants` |
| Colour selector | Colour swatches |
| Out-of-stock guard | Disables add-to-cart when no variant is in stock |
| Price | Formatted with `formatCurrency` (₹) |
| Badges | Sale, New Arrival, Low Stock |

---

### `src/components/products/ProductComparison.tsx`

```tsx
<ProductComparison
  products={Product[]}
  onAddToCart={(product, size, color) => void}
  onClose={() => void}
/>
```

Renders up to 3 products side-by-side in a comparison table. Highlights differences in price, size range, and features.

---

## 5. Fit Components

### `src/components/fit/FitQuestionnaire.tsx`

4-step questionnaire that feeds into Person 2's Fit Engine.

| Step | Fields |
|---|---|
| 1 – Privacy | Consent checkbox, privacy summary |
| 2 – Measurements | Band size (cm), Bust size (cm), Current bra size |
| 3 – Preferences | Fit preference (snug / regular / relaxed), Use case, Concerns |
| 4 – Review | Summary of all inputs, submit button |

On submit: calls `fitStore.submitMeasurements()` → `fitService.calculateFit()`.

```tsx
<FitQuestionnaire
  onComplete={() => void}  // called after successful fit result
  onCancel={() => void}
/>
```

---

### `src/components/fit/FitResult.tsx`

Renders the response from Person 2's Fit Engine.

```tsx
<FitResult
  result={FitResult}
  onAddToCart={(product, size, color) => void}
  onRetake={() => void}
  onClose={() => void}
/>
```

Displays:
- Recommended size (large, prominent)
- Sister sizes
- Fit diagnosis summary
- Recommended products (from AI)
- Fit tips

---

## 6. Order & Fulfilment Components

### `src/components/orders/OrderTracker.tsx`

```tsx
<OrderTracker
  initialOrderNumber="SR-2024-001"  // optional pre-fill
  onClose={() => void}
/>
```

**Flow:**
1. Order number lookup form
2. Status timeline (Placed → Confirmed → Shipped → Delivered)
3. Shipment info (carrier, tracking number, ETA)
4. Cancel order action (if status allows)

---

### `src/components/returns/ReturnRequest.tsx`

```tsx
<ReturnRequest
  orderId="SR-2024-001"  // optional pre-fill
  onClose={() => void}
/>
```

**Flow:**
1. Order lookup
2. Item selection & return reason
3. File upload (optional, damaged product photo)
4. Confirmation & return label info

---

### `src/components/support/SupportTicketForm.tsx`

```tsx
<SupportTicketForm
  initialCategory="damaged_product"  // optional
  onClose={() => void}
/>
```

**Categories:** Order issue, Damaged product, Incorrect item, Delivery query, Refund status, Account issue, Other.

**Flow:** Form → review → submission confirmation (with ticket number).

---

## 7. App Structure

### `src/app/layout.tsx`

Root layout. Loads Google Fonts (Cormorant Garamond + Inter). Wraps app in `Providers`.

### `src/app/providers.tsx`

Client-side provider. Mounts `ToastContainer`, detects mobile viewport, provides context for `uiStore.isMobile`.

### `src/app/page.tsx`

Demo host page. Renders a simple Saint Roman homepage skeleton with the `ChatPanel` and `FloatingButton` integrated.

---

## 8. Hooks

### `src/hooks/useChat.ts`

Primary hook for all chat interactions.

```ts
const {
  messages,
  isLoading,
  panelState,
  sendMessage,
  handleQuickAction,
  resetConversation,
  setPanelState,
} = useChat();
```

---

### `src/hooks/useVoice.ts`

```ts
const {
  isListening,
  isSpeaking,
  transcript,
  startListening,
  stopListening,
  speak,
  cancelSpeech,
} = useVoice();
```

---

## 9. Accessibility

All interactive components:
- Have `aria-label` or `aria-labelledby`
- Are keyboard reachable via Tab
- Use `role` attributes where native semantics are insufficient
- Respect `prefers-reduced-motion` (no animation in reduced-motion mode)
- Touch targets are minimum 44×44px

Modal dialogs trap focus while open. Chat panel announces new messages via `aria-live="polite"` region.

---

## 10. Brand Tokens (Tailwind)

Configured in `tailwind.config.js` under `theme.extend.colors.brand`:

| Token | Hex | Usage |
|---|---|---|
| `brand.ivory` | `#FAF7F2` | Page backgrounds |
| `brand.cream` | `#F5EFE7` | Card backgrounds |
| `brand.champagne` | `#E8D5B7` | Borders, dividers |
| `brand.brown` | `#7D5A32` | Primary actions |
| `brand.brown-dark` | `#5C4123` | Hover states |
| `brand.charcoal` | `#2C2C2C` | Body text |
| `brand.muted` | `#8A7968` | Secondary text |
| `brand.rose` | `#D4A5A5` | Accent |
