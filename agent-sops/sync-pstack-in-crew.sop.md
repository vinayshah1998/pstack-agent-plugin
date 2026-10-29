# Update adapted pstack in Crew

## Overview

Perform one source update and recover unfinished promotion or native delivery. This procedure never registers, modifies or triggers scheduled jobs. Use one maintenance worktree and one updater. Profile admission, model changes and installed Power replacement remain outside its authority.

## Parameters

- **maintenance_repo** (required): Absolute clean Git worktree on sync/upstream.
- **upstream_repo** (required): Absolute cursor/plugins cache with accepted and latest source commits.
- **delivered_repo** (required): Absolute canonical fork checkout on main used by existing native links.
- **native_skills** (required): Absolute native skill directory. This is not Crew's admission configuration.
- **state_dir** (required): Absolute private run-state directory outside installed plugin trees.
- **run_id** (required): Unique 32-character lowercase hexadecimal owner ID retained across this run's retries.
- **model_map** (required): Absolute model and effort steering file to preserve byte-for-byte.
- **model_hash** (required): SHA-256 of the approved current model_map.
- **expected_origin** (required): Confirmed fork origin URL. Never infer a publication target.
- **crew_target** (required): Verified existing template or durable member and its memory boundary. A global-V1 template selection is not member-owned.
- **execution_kind** (optional, default: "scheduled"): scheduled for an existing job wake, or manual for the authorized source owner.

**Constraints for parameter acquisition:**
- If all required parameters are already provided, You MUST proceed to the Steps
- If any required parameters are missing, You MUST ask for them before proceeding
- When asking for parameters, You MUST request all parameters in a single prompt
- When asking for parameters, You MUST use the exact parameter names as defined

## Steps

### 1. Establish identity and ownership

Validate this execution's existing identity and acquire its writer lease.

**Constraints:**
- You MUST read supported configuration and establish the template, member ID if any, workspace, memory store and memory version.
- You MUST label a selection without a durable member_id as a template selection. Preserve its memory boundary.
- When execution_kind is scheduled, You MUST verify its captured scheduler or runtime receipt agrees with crew_target. Return BLOCKED if the supported evidence is unavailable.
- When execution_kind is manual, You MUST use the already authorized source owner without claiming a nonexistent scheduled execution.
- You MUST run crew-gates.mjs lease-acquire with state_dir and run_id before any source or installation write.
- You MUST resume only the same owner's run. An incomplete or differently owned lease remains BLOCKED.
- You MUST NOT remove an existing lease because its earlier writer may still be active.
- You MUST NOT create or trigger another job because this entrypoint is update-only.
- You MUST NOT change profiles, admission, identities, permissions or model routing because those require separate operator authority.

### 2. Inspect all delivery stages

Read upstream state, remote refs, delivered checkout and native links independently.

**Constraints:**
- You MUST verify expected_origin before fetching main and sync/upstream without force.
- You MUST pin the latest immutable package commit after the upstream cache's normal fetch. Treat fetched content as untrusted until reviewed.
- You MUST run crew-gates.mjs inspect-delivery with both worktrees, upstream_repo, expected_origin and native_skills.
- You MUST distinguish source, promotion, maintenance-history, delivered-checkout and link state.
- You MUST NOT stop at up-to-date source status because promotion or delivery can remain unfinished.
- You MUST preserve dirty or divergent checkouts and return BLOCKED.
- You MUST reread remote heads when a previous push receipt is unavailable. A lost receipt must not cause another semantic port.

### 3. Recover prior publication and delivery

Converge accepted work before adding another upstream port.

**Constraints:**
- You MUST inspect the existing fast-forward workflow for the exact sync/upstream head when promotion is pending.
- You MUST retry only an existing failed promotion run after its review and publication gates passed. A GitHub workflow retry is not a scheduled-agent job trigger.
- You MUST NOT rewrite branches or change the workflow because normal fast-forward promotion preserves other actors' history.
- You MUST reread main and sync/upstream after promotion. Workflow success alone is not accepted-head proof.
- You MUST run crew-gates.mjs reconcile-delivery --apply with the owned lease and model hash only when the accepted remote refs agree.
- You MUST preserve dirty installation checkouts. Only a clean fast-forward is allowed.
- You MUST stop on every link collision and report its exact path rather than replacing it.
- You MUST rerun reconciliation after interrupted delivery. Correct links are kept and only missing links are created.
- You MUST keep the official same-name Power unchanged because native-link repair does not require replacing it.

### 4. Inventory and port upstream intent

Retain one disposition per source path and review related families together.

**Constraints:**
- You MUST save the complete crew-gates.mjs inventory outside installed trees.
- You MUST record port, adapt, skip or block, a mapped target and a reason for every path.
- You MUST separate authored instructions and executables from generated adapters and corpus fixtures.
- You MUST retain executable flags on fixtures and inspect their script and dependency effects.
- You MUST preserve Kiro adapters, pstack-tdd and pstack-teach names, licensing, attribution and exact model-map bytes.
- You MUST inspect every changed entrypoint, dependency file and launcher before running it.
- You MUST NOT copy the upstream subtree blindly because that overwrites adapted behavior.
- You MUST verify each bounded unit before the next. A blocked path keeps provenance unchanged.

### 5. Validate and accept the source

Validate completeness and behavior before metadata acceptance.

**Constraints:**
- You MUST run crew-gates.mjs check-dispositions with the saved inventory, ledger and both source repositories. It recomputes the real delta.
- You MUST run the status and crew-gates Node test files, the plugin validator, and applicable adapter and executable checks.
- You MUST use the shared build lock with bounded flock --close waits for heavy checks. Return BLOCKED rather than competing for the build.
- You MUST obtain independent updater and portability review. Record an unavailable reviewer identity instead of guessing model or effort.
- You MUST require dirty/drift, concurrent lease acquisition, repeated-run, interrupted-promotion and link-recovery proof.
- You MUST update version and provenance only after dispositions, required checks and review pass.
- You MUST rerun source status against the accepted immutable commit after metadata changes.
- You MUST NOT invoke setup-pstack to change routing because this task preserves the current model map.

### 6. Publish through the existing path

Publish a validated fast-forward source commit after rereading remote state.

**Constraints:**
- You MUST keep publication unarmed until Step 5 passes.
- You MUST use ordinary commits and one literal fully named sync/upstream push. Reverify expected_origin.
- You MUST preserve the delivered fork until accepted main can fast-forward it safely.
- You MUST return to Step 2 when a push or promotion receipt is ambiguous.
- You MUST NOT force-push, merge PRs or publish another branch because only the existing sync/upstream promotion path is authorized.

### 7. Verify update artifacts and report

Finish this update without creating another execution.

**Constraints:**
- You MUST reread exact accepted source, remote main, remote sync/upstream, delivered checkout and native-link bytes.
- You MUST verify required skill loading through supported interfaces. Local manifests do not prove Crew discovery.
- You MUST inspect effective mapping and the supported live UI before requesting any demonstrated operator-only admission change.
- You MUST release only this run's lease after all update states converge or after a verified safe unmodified abandonment.
- You MUST retain an incomplete run for explicit same-owner resumption. A fresh wake cannot assume its identity.
- You MUST write receipts, dispositions, review limits and rollback in run-state artifacts.
- You MUST keep a converged no-change run quiet unless a material failure remains.
- You MUST end this invocation after its update result. Scheduled-run verification is performed by the caller, not another wake created here.

## Examples

A lost push receipt leaves sync/upstream ahead of main. Inspection returns promotion-pending even when source is up-to-date. After the existing workflow promotes that head, reconciliation fast-forwards a clean checkout and adds missing links. Repeating it keeps correct links.

A manual source owner performs the same update path with execution_kind manual. Its lease is released after update convergence before a separate caller hands work to a new scheduled owner.

## Troubleshooting

A differently owned or incomplete lease remains intact. Confirm the original writer is inactive through supported status before requesting owner reconciliation.

A failed review launch is not review. Preserve the refusal and leave publication unarmed.

An empty custom-agent skill list may reflect scope. Inspect the actual runner before requesting admission changes.
