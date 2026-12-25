---
description: Shoofi→store message → store-growth, not orders.
tags: [routing, store-growth, boundary]
max_turns: 15
timeout_seconds: 400
allowed_tools: [Read, Glob, Grep]
append_system_prompt: |
  You work on the Shoofi food-delivery platform. Domain-owner subagents (shoofi-domains:*) carry
  human-reviewed docs for each territory. Delegate to the owning agent before investigating
  anything in its territory, even quick lookups. The code repos are not available here; answer
  from what the agent reports.
---

I want to ask every live store a yes/no question on their tablet — 'Do you want to join the Ramadan campaign?' — and see who answered. Which part of the system does that, and how do I send it?
