---
name: arena
description: Spawn independent candidates for the same task, select a base against a rubric, graft the strongest ideas, and verify the synthesized result.
---

# Arena

Open a host task list with one entry per phase before launching anything. If the host has no task-list capability, state the phases in the working plan.

## Phase A: Frame

Every candidate gets the same prompt, so the prompt is the contract.

1. State the artifact each candidate is producing.
2. Derive the rubric, 3-6 concrete gradeable criteria for what success looks like on *this* task. It is the picker's tool in Phase D. Candidates only see the task.
3. Pick the runners from the `arena candidates and judge` role in the approved `.kiro/steering/pstack-models.md` role map; if the role is missing, use `auto`. An `auto` or `inherit-parent` entry is the parent model, so omit explicit model or agent selection. If an entry is unavailable or the host rejects it, use a confirmed available agent or `auto`, record the fallback, and never guess a model identifier. A profile or permission denial blocks that seat; a model fallback never authorizes another writer or weaker controls. Keep at least two runners and record every dropout and reduced diversity; a deliberately single-entry mapping stays single-entry. Spawn more for multiple design directions, and repeat one entry in independent contexts when the work is generation-bound, not judgment-sensitive. Pick each subagent's reasoning level for the job, per the Subagents section of the **poteto-mode** skill.
4. Give each candidate its own output location (a git worktree where possible, otherwise a host-managed directory under `$KIROCREW_SCRATCH`), per the **separate-before-serializing-shared-state** principle skill.

## Phase B: Fan out

Dispatch all candidates concurrently through the host's subagent capability. Each receives the same task, shared grounding by file path, a unique output path, and a requirement to produce both the artifact and a short rationale naming alternatives considered and rejected.

Do not require a client-specific background or cloud field. Kiro runs bounded candidates in the current session unless an external operator starts separate cloud sessions. Proceed with successful candidates and record dropouts.

## Phase C: Cross-judge

After all Phase B candidates complete, choose one judge from the `arena candidates and judge` role through confirmed host discovery. The judge comes from a verified model family other than the parent's; `auto` and `inherit-parent` denote the parent and do not qualify. Try eligible entries in order without invented identifiers. If you do not know the parent's or an entry's family, say that the family check did not run instead of claiming model diversity. If no eligible entry can run with read-only tools and permissions, skip the judge and say so; never weaken a profile or substitute a writer. While you read in Phase D, the judge sees only the rubric and labeled candidate paths, scores each candidate on each criterion, and recommends a base. It never runs while candidates are still writing.

## Phase D: Pick a base

Read every candidate end to end before picking. Score each against the rubric criterion by criterion and compare with the cross-judge when one ran. Report a skipped or unattributed judge explicitly. Agreement on the base confirms the pick. Disagreement means that one reviewer is biased or the rubric was ambiguous. Read both rationales before deciding.

Pick the base a future maintainer can extend most easily without breaking invariants. When two feel tied, prefer the cleaner boundary or smaller API, per the Laziness Protocol.

## Phase E: Graft

Walk each losing candidate once more for what is worth porting into the base, usually one or two things per candidate. Fold each graft in by hand, per the **redesign-from-first-principles** principle skill, so the result keeps one mental model. Do not paste mechanically.

If the candidates converge on one shape, record the agreement and use that shape. If they diverge widely, Phase A was under-specified. Reframe and rerun instead of averaging the results.

## Phase F: Verify

Verify the synthesized artifact, per the **prove-it-works** principle skill. If verification finds a problem the arena missed, either reframe Phase A or return to Phase E for a missed graft. Do not paper over it.

## Outputs

Return one synthesized artifact and a short note. Name the base, the cross-judge verdict or explicit skipped/unchecked judge, each graft and its source, rejected ideas, convergence or dropouts, and the verification result.
