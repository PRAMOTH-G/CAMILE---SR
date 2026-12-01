# PERSON 3 – Security Guide

## Principles

1. **Backend is authoritative** – The frontend never makes authorization decisions.
2. **No sensitive data in client storage** – Auth tokens in sessionStorage only. Body measurements never persisted. Order details never cached locally.
3. **No secrets in frontend** – All private API keys are server-side only.
4. **Input validation** – All user inputs validated with Zod schemas and manual validation before API submission.
5. **XSS prevention** – No `dangerouslySetInnerHTML`. All text rendered as text nodes via React.
6. **File validation** – Upload type and size validated before submission. Only JPEG, PNG, WebP, HEIC allowed. Max 5 MB.
7. **Console safety** – No sensitive data logged: no measurements, no tokens, no order details.
8. **Privacy by default** – Body measurements discarded at session end, not sent to analytics.

## Authentication Flow

```
Customer logs in on Saint Roman website
       ↓
Auth token placed in sessionStorage('sr_auth_token')
       ↓
Camille reads token for authenticated API calls (orders, returns, support)
       ↓
Token cleared on logout / session expiry
```

## Dev Mode Safety

- `NEXT_PUBLIC_DEV_MOCK_MODE=true` must **never** be set in production
- Dev mode banner clearly labels all mock data
- Mock responses tagged with `[DEV MODE]`
- Separate mock service files never imported in production paths

## HTTPS

All API calls must use HTTPS in production. The frontend enforces this via the API_CONFIG URLs.

## CSRF

For state-changing operations (POST/PATCH/DELETE), the backend should implement CSRF tokens. The frontend passes them as request headers when provided by the backend session.

## Responsible Disclosure

Report security issues to the Saint Roman engineering team. Do not publish vulnerabilities publicly.
