---
description: Coverage question → delivery; coverage is keyed on the store's pickup zone.
tags: [routing, delivery, doc-fact]
max_turns: 15
timeout_seconds: 400
allowed_tools: [Read, Glob, Grep]
append_system_prompt: |
  You work on the Shoofi food-delivery platform. Domain-owner subagents (shoofi-domains:*) carry
  human-reviewed docs for each territory. Delegate to the owning agent before investigating
  anything in its territory, even quick lookups. The code repos are not available here; answer
  from what the agent reports.
---

A customer living in one town cannot order delivery from a store in the next town; the app says there is no delivery. Which location decides whether a delivery company covers that order: the customer's town or the store's location?
