---
description: Money-in question → payments; receipt link is filled later, not at charge.
tags: [routing, payments, doc-fact]
max_turns: 15
timeout_seconds: 400
allowed_tools: [Read, Glob, Grep]
append_system_prompt: |
  You work on the Shoofi food-delivery platform. Domain-owner subagents (shoofi-domains:*) carry
  human-reviewed docs for each territory. Delegate to the owning agent before investigating
  anything in its territory, even quick lookups. The code repos are not available here; answer
  from what the agent reports.
---

A customer says the receipt link on their order is empty right after they paid by card. Is that a bug? When does that link get filled in?
