---
description: Ad inventory question → ad-packages; 2 paid home banners per region.
tags: [routing, ad-packages, doc-fact]
max_turns: 15
timeout_seconds: 400
allowed_tools: [Read, Glob, Grep]
append_system_prompt: |
  You work on the Shoofi food-delivery platform. Domain-owner subagents (shoofi-domains:*) carry
  human-reviewed docs for each territory. Delegate to the owning agent before investigating
  anything in its territory, even quick lookups. The code repos are not available here; answer
  from what the agent reports.
---

How many paid home-screen banner slots can we sell at the same time, and is that counted per town, per zone or per region?
