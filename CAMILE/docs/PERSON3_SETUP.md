# PERSON 3 – Setup Guide

## Prerequisites
- Node.js 20 or 24
- pnpm 10.x (`npm install -g pnpm`)

## Installation

```bash
cd "e:\SAINT ROMAN  OFFICIAL\CAMILE"
pnpm install
```

## Environment Configuration

```bash
copy .env.example .env.local
# Then edit .env.local with your actual API URLs
```

Key variables:
```
NEXT_PUBLIC_AI_API_URL=http://localhost:8001        # Person 1
NEXT_PUBLIC_FIT_API_URL=http://localhost:8002       # Person 2
NEXT_PUBLIC_COMMERCE_API_URL=http://localhost:8003  # Commerce
NEXT_PUBLIC_DEV_MOCK_MODE=true                      # false in production
```

## Development

```bash
pnpm dev        # Start dev server on http://localhost:3000
```

## Build for Production

```bash
pnpm build      # TypeScript + Next.js build
pnpm start      # Production server
```

## Testing

```bash
pnpm test                  # Vitest unit tests
pnpm test:coverage         # With coverage report
pnpm test:e2e              # Playwright E2E (requires dev server)
pnpm typecheck             # TypeScript type checking
```

## Enable Real APIs

1. Set `NEXT_PUBLIC_DEV_MOCK_MODE=false` in `.env.local`
2. Set the correct API base URLs for Person 1, Person 2 and the commerce backend
3. Confirm the API contracts match the adapters in `src/services/`
4. Restart the dev server

## Website Integration (Embed)

Add to any page of the Saint Roman website:
```html
<script>
  window.CamilleConfig = {
    baseUrl: 'https://camille.saintoman.com',
    primaryColor: '#7D5A32',
    position: 'right',
  };
</script>
<script src="https://camille.saintoman.com/embed.js" async></script>
```
