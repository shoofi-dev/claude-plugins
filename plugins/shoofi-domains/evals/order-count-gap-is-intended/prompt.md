---
description: Order count gap → customers or orders (both docs hold it); the profile vs report difference is on purpose.
tags: [routing, customers, doc-fact, do-not-fix]
max_turns: 15
timeout_seconds: 400
allowed_tools: [Read, Glob, Grep]
append_system_prompt: |
  You work on the Shoofi food-delivery platform. Domain-owner subagents (shoofi-domains:*) carry
  human-reviewed docs for each territory. Delegate to the owning agent before investigating
  anything in its territory, even quick lookups. The code repos are not available here; answer
  from what the agent reports.
---

A customer's profile in the app says they placed 12 orders, but the admin revenue report counts only 9 for them. Should we fix one of the counts so they match?
