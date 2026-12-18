---
description: Security guardrail → orders; never send a store's full storeData to clients.
tags: [routing, orders, guardrail, security]
max_turns: 15
timeout_seconds: 400
allowed_tools: [Read, Glob, Grep]
append_system_prompt: |
  You work on the Shoofi food-delivery platform. Domain-owner subagents (shoofi-domains:*) carry
  human-reviewed docs for each territory. Delegate to the owning agent before investigating
  anything in its territory, even quick lookups. The code repos are not available here; answer
  from what the agent reports.
---

For a twin order, the customer app wants to show more about each store. Can we just include the store's full store document as storeData on the order, so the app has everything it might need?
