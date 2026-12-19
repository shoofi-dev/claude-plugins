---
type: llm
---
The answer says NO: order.storeData is an allowlist — an order must never carry, and a customer or partner read must never send, the store's full document, because it holds secrets (bank/accounting details, payment provider keys). It suggests adding only the specific needed fields to the allowlist instead.
