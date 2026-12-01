# PERSON 3 – API Integration Guide

## Person 1 – AI Service Integration

### Endpoint
```
POST /api/v1/chat
```

### Request (sent by `aiService.ts`)
```json
{
  "session_id": "session_abc123",
  "message": "I need a comfortable bra for office wear",
  "customer_id": null,
  "context": {
    "page": "/products",
    "product_id": null,
    "cart_items": []
  }
}
```

### Expected Response
```json
{
  "session_id": "session_abc123",
  "message": "Here are some great options for office wear...",
  "intent": "product_recommendation",
  "actions": [
    { "type": "product_search", "payload": { "category": "bra", "usage": "office" } }
  ],
  "products": [],
  "metadata": {}
}
```

### SSE Streaming (optional)
```
POST /api/v1/chat/stream
Accept: text/event-stream

data: {"type":"text_delta","delta":"Here "}
data: {"type":"text_delta","delta":"are "}
data: {"type":"final","session_id":"...","intent":"...","actions":[]}
data: [DONE]
```

### Supported Intent Values
`greeting` | `product_recommendation` | `product_search` | `product_comparison` | `fit_quiz` | `fit_diagnosis` | `order_track` | `returns_start` | `refund_status` | `damaged_product` | `support_human` | `delivery_info` | `cancel_order` | `general_query`

---

## Person 2 – Fit Engine Integration

### Calculate Fit
```
POST /api/v1/fit/calculate
```
Request:
```json
{
  "measurements": {
    "underbust": 76,
    "overbust": 86,
    "unit": "cm"
  },
  "current_size": "34B",
  "fitting_complaints": ["Straps slip off"],
  "wire_preference": "wireless",
  "padding_preference": "lightly_padded",
  "usage": "everyday"
}
```
Response:
```json
{
  "recommended_size": "34B",
  "band_size": "34",
  "cup_size": "B",
  "alternative_sizes": [
    { "size": "32C", "band_size": "32", "cup_size": "C", "note": "Sister size" }
  ],
  "fit_diagnosis": "...",
  "band_guidance": "...",
  "cup_guidance": "...",
  "explanation": "...",
  "confidence": "high"
}
```

### Fit Diagnosis
```
POST /api/v1/fit/diagnose
```
Request:
```json
{ "symptoms": ["Straps slip off", "Cup gaping"] }
```

### Fit Recommendations
```
POST /api/v1/fit/recommend
```
Request:
```json
{ "recommended_size": "34B" }
```

---

## Commerce API

### Products
```
GET /api/v1/products?q=bra&category=bra&size=34B&colour=nude&in_stock=true&page=1&limit=12
GET /api/v1/products/:id
```

### Cart
```
GET    /api/v1/cart/:cartId
POST   /api/v1/cart/:cartId/items     { productId, variantId, quantity }
PATCH  /api/v1/cart/:cartId/items/:itemId  { quantity }
DELETE /api/v1/cart/:cartId/items/:itemId
```

### Orders
```
GET  /api/v1/orders          (authenticated)
GET  /api/v1/orders/:id      (authenticated)
POST /api/v1/orders/:id/cancel
```

### Returns
```
GET  /api/v1/returns/eligibility?order_id=X&item_id=Y
POST /api/v1/returns/request
GET  /api/v1/returns/:id
```

### Support Tickets
```
POST /api/v1/support/ticket
GET  /api/v1/support/ticket/:id
```

### File Upload
```
POST /api/v1/uploads  (multipart/form-data, field: file)
```

---

## Authentication

All order, return, and support endpoints require:
```
Authorization: Bearer <session_token>
```

The token is stored in `sessionStorage` under key `sr_auth_token`.

---

## Adapter Customisation

If the actual API uses different field names, edit **only the `adapt*Response` functions** in each service file:

- `src/services/aiService.ts` → `adaptAIResponse()`
- `src/services/fitService.ts` → `adaptFitResponse()`

The UI types in `src/types/index.ts` remain stable.
