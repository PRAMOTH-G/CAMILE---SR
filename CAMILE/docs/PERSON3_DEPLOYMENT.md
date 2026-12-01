# Person 3 – Camille AI Concierge: Deployment Guide

---

## 1. Environment Variables

Copy `.env.example` to `.env.local` for local development, or set these in your hosting platform's dashboard for production.

```env
# ── AI Service (Person 1) ──────────────────────────────────────────
NEXT_PUBLIC_AI_SERVICE_URL=https://ai.saintroman.in
AI_SERVICE_INTERNAL_URL=http://ai-service:8000   # server-side only (optional)

# ── Fit Engine (Person 2) ──────────────────────────────────────────
NEXT_PUBLIC_FIT_ENGINE_URL=https://fit.saintroman.in
FIT_ENGINE_INTERNAL_URL=http://fit-engine:8001   # server-side only (optional)

# ── Commerce / Backend ─────────────────────────────────────────────
NEXT_PUBLIC_PRODUCTS_API_URL=https://api.saintroman.in
NEXT_PUBLIC_ORDERS_API_URL=https://api.saintroman.in
NEXT_PUBLIC_RETURNS_API_URL=https://api.saintroman.in
NEXT_PUBLIC_SUPPORT_API_URL=https://api.saintroman.in

# ── Dev Mode (MUST be false / absent in production) ────────────────
NEXT_PUBLIC_DEV_MOCK_MODE=false

# ── App metadata ──────────────────────────────────────────────────
NEXT_PUBLIC_APP_URL=https://www.saintroman.in
NEXT_PUBLIC_BRAND_NAME=SAINT ROMAN
NEXT_PUBLIC_ASSISTANT_NAME=Camille
```

> [!CAUTION]
> Never set `NEXT_PUBLIC_DEV_MOCK_MODE=true` in a production environment. The mock layer returns fabricated data and must only be used for local development.

---

## 2. Vercel (Recommended)

### One-click deploy

1. Push the `CAMILE/` directory to a GitHub repository.
2. Import the repository in [vercel.com/import](https://vercel.com/import).
3. Set **Root Directory** to `/` (the repo root).
4. Add all environment variables from Section 1 in the Vercel project settings.
5. Set **Build Command** to `pnpm build`.
6. Set **Install Command** to `pnpm install`.
7. Click **Deploy**.

### Vercel CLI deploy

```bash
npx vercel --prod
```

### Environment variable checklist for Vercel

| Variable | Required | Scope |
|---|---|---|
| `NEXT_PUBLIC_AI_SERVICE_URL` | ✅ Yes | All |
| `NEXT_PUBLIC_FIT_ENGINE_URL` | ✅ Yes | All |
| `NEXT_PUBLIC_PRODUCTS_API_URL` | ✅ Yes | All |
| `NEXT_PUBLIC_DEV_MOCK_MODE` | Set to `false` | All |

---

## 3. Docker

### Dockerfile

```dockerfile
FROM node:20-alpine AS base
RUN npm install -g pnpm

WORKDIR /app

# Install dependencies
COPY package.json pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile

# Build
COPY . .
RUN pnpm build

# Production server
FROM node:20-alpine AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1

COPY --from=base /app/.next/standalone ./
COPY --from=base /app/.next/static ./.next/static
COPY --from=base /app/public ./public

EXPOSE 3000
CMD ["node", "server.js"]
```

### Build & run

```bash
docker build -t camille-concierge:latest .
docker run -p 3000:3000 \
  -e NEXT_PUBLIC_AI_SERVICE_URL=https://ai.saintroman.in \
  -e NEXT_PUBLIC_FIT_ENGINE_URL=https://fit.saintroman.in \
  -e NEXT_PUBLIC_PRODUCTS_API_URL=https://api.saintroman.in \
  -e NEXT_PUBLIC_DEV_MOCK_MODE=false \
  camille-concierge:latest
```

### Docker Compose (with Person 1 & 2)

```yaml
version: '3.9'
services:
  camille:
    build: ./CAMILE
    ports:
      - "3000:3000"
    environment:
      NEXT_PUBLIC_AI_SERVICE_URL: http://ai-service:8000
      NEXT_PUBLIC_FIT_ENGINE_URL: http://fit-service:8001
      NEXT_PUBLIC_PRODUCTS_API_URL: http://api:9000
      NEXT_PUBLIC_DEV_MOCK_MODE: "false"
    depends_on:
      - ai-service
      - fit-service

  ai-service:         # Person 1
    image: saintroman/ai-service:latest
    ports: ["8000:8000"]

  fit-service:        # Person 2
    image: saintroman/fit-engine:latest
    ports: ["8001:8001"]
```

---

## 4. Node.js Standalone

```powershell
# Production build
Set-Location "e:\SAINT ROMAN  OFFICIAL\CAMILE"
npx pnpm build

# Start production server
npx pnpm start

# Custom port
set PORT=4000 && npx pnpm start
```

---

## 5. Embed Script Deployment

The `public/embed.js` script enables embedding Camille into any existing website (the Saint Roman main site, for example).

### Embedding on the host site

Add this snippet before `</body>`:

```html
<script>
  window.CamilleConfig = {
    assistantUrl: 'https://camille.saintroman.in',  // Camille app URL
    position: 'bottom-right',
    primaryColor: '#7D5A32',
    assistantName: 'Camille',
  };
</script>
<script src="https://camille.saintroman.in/embed.js" async></script>
```

The embed script:
- Injects an iframe pointed at the Camille app
- Listens for `postMessage` events for state sharing
- Tracks SPA navigation on the host site and passes page context to Camille
- Respects the host site's existing cookie consent (does not set cookies itself)

### postMessage API

The host site can send messages to Camille:

```js
// Open the concierge
window.CamilleEmbed.open();

// Send a pre-filled message
window.CamilleEmbed.sendMessage('Track order SR-2024-001');

// Update page context (call on route change)
window.CamilleEmbed.setContext({
  page: '/products/eternal-comfort-bra',
  productId: 'P001',
  cartItems: [],
});

// Close
window.CamilleEmbed.close();
```

---

## 6. CDN / Static Assets

Fonts are loaded from Google Fonts CDN:

```
https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;0,600;1,300;1,400&family=Inter:wght@300;400;500;600&display=swap
```

If the host site operates in a restricted network environment (no Google Fonts), self-host the fonts and update `src/app/globals.css` accordingly.

---

## 7. Build Verification Checklist

Before deploying to production, verify:

- [ ] `npx pnpm typecheck` exits with code 0
- [ ] `npx pnpm build` exits with code 0
- [ ] `npx pnpm test --run` exits with code 0 (50/50 tests pass)
- [ ] `NEXT_PUBLIC_DEV_MOCK_MODE` is NOT set to `true`
- [ ] All `NEXT_PUBLIC_*_URL` variables point to real production endpoints
- [ ] `DevModeBanner` is not visible in production (auto-hidden when mock mode is off)
- [ ] Floating Camille button appears on the demo page
- [ ] Chat panel opens and shows the welcome message
- [ ] Voice button is present (may be disabled if browser does not support Web Speech API)

---

## 8. Performance Notes

| Metric | Value (production build) |
|---|---|
| Homepage JS (First Load) | ~135 kB |
| Shared chunks | ~105 kB |
| Largest route | `/` at 18.5 kB |

The app uses Next.js static generation for the demo page. The chat panel is fully client-side (`'use client'`) and lazy-loads its services.

For further optimization:
- Enable Next.js Image Optimization (`next/image`) for product images once real product assets are available
- Enable `output: 'standalone'` in `next.config.js` for Docker deployment
- Use Vercel Edge Functions for the `/api/chat` proxy if Person 1's AI service is on the same Vercel account
