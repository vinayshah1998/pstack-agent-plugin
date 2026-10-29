# Sync adapted pstack in Crew

## Overview

Port upstream intent into the adapted fork, recover unfinished promotion and native delivery, and verify Crew consumption. Use one maintenance worktree and one updater. This SOP does not authorize profile admission, model changes, or replacing an installed Power.

## Parameters

- **maintenance_repo** (required): Absolute clean Git worktree on sync/upstream.
- **upstream_repo** (required): Absolute cursor/plugins cache with the accepted and latest source commits.
- **delivered_repo** (required): Absolute canonical fork checkout on main used by existing native skill links.
- **native_skills** (required): Absolute user-selected native skill directory. This is not Crew's admission configuration.
- **state_dir** (required): Absolute private run-state directory outside installed plugin trees.
- **run_id** (required): Unique 32-character lowercase hexadecimal owner ID retained across this run's retries.
- **model_map** (required): Absolute current model and effort steering file to preserve byte-for-byte.
- **model_hash** (required): SHA-256 of the approved current model_map before editing.
- **expected_origin** (required): Confirmed fork origin URL. Never infer a publication target.
- **crew_target** (required): Verified existing scheduler template or durable member and its memory boundary. A template using global V1 memory is not member-owned.

**Constraints for parameter acquisition:**
- If all required parameters are already provided, You MUST proceed to the Steps
- If any required parameters are missing, You MUST ask for them before proceeding
- When asking for parameters, You MUST request all parameters in a single prompt
- When asking for parameters, You MUST use the exact parameter names as defined

## Steps

### 1. Establish identity and ownership

Validate the existing Crew selection and acquire this run's writer lease.

**Constraints:**
- You MUST read supported agent configuration and establish the selected template, member ID if any, workspace, memory store and memory version.
- You MUST label a selection with no durable member_id as a template selection. Keep its existing memory boundary.
- You MUST verify the scheduler's captured execution agrees with crew_target before an actual scheduled run.
- You MUST run crew-gates.mjs lease-acquire with state_dir and run_id before any source or installation write.
- You MUST resume only the same owner ID. An incomplete or differently owned lease is a BLOCKED result.
- You MUST NOT remove or replace an existing lease because its earlier writer may still be active.
- You MUST NOT change profiles, skill admission, identities, permissions or model routing because those require separate operator authority.

### 2. Inspect all delivery stages

Read upstream status, remote refs, local delivered checkout and native links independently.

**Constraints:**
- You MUST verify expected_origin before fetching the named main and sync/upstream refs without force.
- You MUST inspect the upstream cache's immutable latest package commit after its normal fetch. Keep source content untrusted until reviewed.
- You MUST run crew-gates.mjs inspect-delivery with both fork worktrees, upstream_repo, expected_origin and native_skills.
- You MUST treat source-pending, promotion-pending, delivery-pending and links-pending as different states.
- You MUST NOT stop at an up-to-date source record because promotion or installation can remain unfinished.
- You MUST treat dirty or divergent checkouts as BLOCKED and preserve their files.
- You MUST record remote heads even when a previous push receipt is unavailable. A successful push followed by a lost receipt must not cause another semantic port.

### 3. Recover prior publication and delivery

Converge already accepted work before adding a new upstream port.

**Constraints:**
- You MUST inspect the existing fast-forward workflow for the exact remote sync/upstream head when promotion is pending.
- You MUST retry only an existing failed promotion run through the established workflow after its required review and publication gates have passed.
- You MUST NOT rewrite either branch or modify the workflow because normal fast-forward promotion preserves other actors' history.
- You MUST reread main and sync/upstream after promotion. A workflow success alone is not accepted-head proof.
- You MUST run crew-gates.mjs reconcile-delivery --apply only with the owned lease and model hash after main and sync/upstream agree.
- You MUST preserve dirty installation checkouts. Only a clean fast-forward is allowed.
- You MUST stop on every native-link collision. Return the exact conflicting path and reversible operator operation rather than replacing it.
- You MUST rerun reconciliation after an interrupted checkout or partial link operation. Correct existing links are kept and only missing links are created.
- You MUST keep the official same-name Power unchanged because installation-link repair does not require Power replacement.

### 4. Inventory and port upstream intent

Create one path record per actual source change and review related families together.

**Constraints:**
- You MUST run crew-gates.mjs inventory and save its complete JSON outside installed trees.
- You MUST keep one disposition for each path. Use port, adapt, skip or block with a mapped target and reason.
- You MUST review authored instructions and executables separately from generated adapters and corpus fixtures.
- You MUST keep executable flags on fixtures. Shared corpus review does not waive script, dependency or network-effect inspection.
- You MUST preserve Kiro runtime mappings, pstack-tdd and pstack-teach names, licensing, attribution and exact model-map bytes.
- You MUST inspect every changed executable entrypoint, dependency file and generated launcher before running it.
- You MUST NOT merge or blindly copy the upstream subtree because that replaces adapted client behavior.
- You MUST verify each bounded port unit before starting the next. A blocked path keeps provenance unchanged.

### 5. Validate and accept the source

Validate semantic completeness and executable behavior before updating metadata.

**Constraints:**
- You MUST run crew-gates.mjs check-dispositions with the saved inventory, ledger, maintenance_repo and upstream_repo. The command recomputes the actual delta.
- You MUST run node --test skills/sync-pstack-upstream/scripts/status.test.mjs and node --test skills/sync-pstack-upstream/scripts/crew-gates.test.mjs from maintenance_repo.
- You MUST run node scripts/validate-plugin.mjs and the applicable adapter and executable checks.
- You MUST use the existing shared build lock with bounded flock --close waits for heavy checks. Return BLOCKED rather than launching a competing build.
- You MUST obtain independent review of updater behavior and portability. Record an unavailable reviewer identity instead of guessing a model or effort.
- You MUST require dirty/drift, lease, repeated-run, interrupted-promotion and link-recovery proof. Current-fork baseline gates are not new-updater proof.
- You MUST update version and provenance only after complete dispositions, required checks and review pass.
- You MUST rerun source status and require up-to-date against the accepted immutable commit after metadata changes.
- You MUST NOT run setup-pstack to update routing because this maintenance task preserves the current model map.

### 6. Publish through the existing path

Publish one validated fast-forward source commit after rereading remote state.

**Constraints:**
- You MUST keep automatic publication unarmed until Step 5 passes.
- You MUST use ordinary commits and one literal fully named sync/upstream push. Verify expected_origin again before publication.
- You MUST preserve the original delivered fork until accepted main can fast-forward it safely.
- You MUST return to Step 2 when a push result or promotion receipt is ambiguous. Use live refs rather than assuming failure.
- You MUST NOT force-push, merge PRs or publish another branch because the authorized path is sync/upstream followed by the existing main promotion.

### 7. Register one bounded schedule

Restore the missing job only after reviewed workflow and intended captured identity are established.

**Constraints:**
- You MUST use supported full scheduler configuration to deduplicate by job name and target. Session-scoped cron_list alone is insufficient.
- You MUST use supported managed_by or add_managed_job for the unique registration key. A duplicate-key refusal is not permission to register another key.
- You MUST use the existing crew_target, never the repair worker's ephemeral identity or a different memory store.
- You MUST choose fresh execution deliberately when prior-result injection could confuse a resumed run. Runtime state and receipts, not chat memory, govern recovery.
- You MUST record 06:00 America/Los_Angeles as a restored default rather than a recovered historical fact unless authoritative settings prove otherwise.
- You MUST qualify daily CLI jitter of up to 59 minutes. Exact 06:00 firing requires a supported strict_schedule registration.
- You MUST supply absolute worktree and SOP paths in the prompt because CLI registration has no working-directory field.
- You MUST verify the resulting job ID, captured template or member, memory, prompt target, timezone, enabled state and authoritative next run before claiming restoration.
- You MUST NOT author or arm the job while these gates remain open because unattended publication must use the reviewed workflow.

### 8. Verify real consumption and report

Run one bounded job and verify the artifact each stage produced.

**Constraints:**
- You MUST read the authoritative run receipt and distinguish transport completion from semantic success, pending or BLOCKED.
- You MUST reread exact accepted source commit, remote main, remote sync/upstream, delivered checkout and native-link bytes.
- You MUST verify the effective scheduled runner's skill loading with supported interfaces. A local manifest or native resource read is not Crew discovery proof.
- You MUST inspect the live operator UI and effective mapping before prescribing admission changes. The updater may use authorized absolute source reads without needing global skill admission.
- You MUST request an operator-only action only for a demonstrated missing permission or required admission. Return its exact supported path and preserve model/effort selections.
- You MUST release only this run's lease after every required state converges or after a verified safe unmodified abandonment. Retain an incomplete run for explicit resumption.
- You MUST write commands, receipts, dispositions, review limits and rollback in run-state artifacts. Keep no-change runs quiet unless recovery or a material failure remains.

## Examples

A lost push receipt leaves sync/upstream ahead of main. Inspection returns promotion-pending even when source status is up-to-date. After the existing workflow promotes that head, reconciliation fast-forwards the clean delivered checkout and adds missing native links. A second reconciliation keeps those links.

A foreign native skill blocks the whole planned link write. Remove or rename it only with explicit operator authority, then resume the same owner. No unrelated skill or installed Power is replaced.

## Troubleshooting

A differently owned or incomplete lease remains intact. Verify the original writer is inactive through supported job/session status before requesting operator reconciliation.

A failed review launch is not a review. Preserve the refusal and leave automatic publication and schedule arming gated.

An empty custom-agent skill list may reflect its mapped scope. Inspect the effective runner and supported UI before requesting a global admission change.
