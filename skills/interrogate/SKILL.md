---
name: interrogate
description: "Run independent adversaries against a change or design. Keep only findings proven by a real run and verified against the user's intent. Use for interrogate, adversarial review, multi-model review, challenge this, stress test this code, or find blind spots."
---

# Interrogate

Adversaries try to break a change or design. A finding survives only when a run proves it. Report findings; do not apply fixes.

## Frame

Use the user's named scope. Otherwise use the branch diff from the appropriate merge base through the working tree. Restate the goal with `in-your-own-words`, using the request, commits and review description. Ask only when the evidence cannot establish the intent.

## Fan out

Use the Frame and Fan out phases of `arena`, substituting the approved `adversarial reviewers` role for the arena panel. Preserve its exact model and independent effort overrides. A missing role uses confirmed host fallbacks, never Cursor slugs or guessed suffixes. Apply supported speed controls per `poteto-mode` and report unavailable controls.

Give each adversary its own worktree or explicitly approved scratch tree, including a verified copy of the scope's uncommitted changes. Keep the user's canonical checkout and unrelated edits untouched. Enforce each adversary's write scope through tools and permissions. When only a constrained read-only interface is available, it may run authorized no-write probes; report tests requiring a writable fixture as an evidence gap. Do not weaken a profile or use another writer after a policy denial.

Give each adversary the same scope, intent and brief:

> Break this change. Prove each finding with a run against real code, such as a failing test, a reproduction script, or command output showing wrong behavior. For a plan, use an authorized isolated prototype or current-tree probe. Keep scratch changes in your owned tree. Report a title, exact command, actual output and output the intent requires. Leave out what you did not run, including style opinions and risks needing a future change. No findings is valid. Report unavailable execution as a gap rather than a pass.

## Verify

Rerun every reported command against the same reviewed source and inspect its artifacts. Keep a finding only when the observed failure breaks the stated intent. Drop unproven or out-of-scope findings and merge common root causes. Do not assume a reviewer summary proves the run.

Skip arena's cross-judge, base selection and graft phases. The result keeps every independently verified failure, not one adversary's preferred implementation. Restore only run-owned scratch bytes without reverting unrelated work.

## Output

- **Intent**: the goal restatement.
- **Findings**: each verified command, actual output, intent violation and reporting adversaries. Say no verified findings when none survive.
- **Dropped**: per-adversary dropped count and reasons.
- **Gaps**: unexecuted checks, unknown model/effort identity, unavailable integrations and reduced diversity. Do not infer a model from an opaque review interface.
