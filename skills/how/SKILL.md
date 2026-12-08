---
name: how
description: 'Use for "how does X work", code walkthroughs before changing something, and placement / ownership / layering questions ("where should this live", "which package owns this", "is this the right layer"). Explains subsystem architecture, runtime flow, and onboarding mental models. Use why for motivation.'
---

# How

Explore the codebase to answer "how does X work?" questions.

If the scope is ambiguous, state your interpretation and explore. The user can redirect.

## 1. Explain

Dispatch one subagent through the host's subagent capability that explores and explains in one pass. Use the configured `explanation and synthesis` role from `setup-pstack`, or `auto` when the role is missing; for `auto` or `inherit-parent`, omit explicit model or agent selection. If a configured entry is unavailable, use a confirmed available agent or `auto` and record the fallback. Pick its reasoning level for the job, per the Subagents section of the **poteto-mode** skill. Enforce no-write behavior through the agent's tools and permissions; a prose read-only label is not a security boundary. Give it the user's question and this brief:

> You are writing an architectural explanation for a senior engineer. Explore the codebase and write an explanation that a senior engineer unfamiliar with this area could read and walk away with a solid mental model. They should understand the architecture well enough to start working in it confidently. You have read-only access to the codebase.

## 2. Present

Present the subagent's output. Light edits for clarity or context from the conversation are fine. Do not substantially rewrite it.
