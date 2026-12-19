---
description: Store payout question → accountant, not payments (money out vs money in).
tags: [routing, accountant, boundary]
max_turns: 15
timeout_seconds: 400
allowed_tools: [Read, Glob, Grep]
append_system_prompt: |
  You work on the Shoofi food-delivery platform. Domain-owner subagents (shoofi-domains:*) carry
  human-reviewed docs for each territory. Delegate to the owning agent before investigating
  anything in its territory, even quick lookups. The code repos are not available here; answer
  from what the agent reports.
---

The owner of a pizza store says the monthly transfer we sent them is lower than they expected, and they think a coupon was taken out of their side. Where would I look to explain that number?
