# Bootstrap the Crew pstack schedule

## Overview

Restore and verify one missing daily updater after the source workflow passes review. This is an operator-authorized bootstrap procedure, not a recurring job entrypoint. It hands the writer lease to a fresh scheduled owner before the first trigger.

## Parameters

- **maintenance_repo** (required): Absolute clean sync/upstream maintenance worktree.
- **upstream_repo** (required): Absolute cursor/plugins cache.
- **delivered_repo** (required): Absolute canonical main checkout used by native links.
- **native_skills** (required): Absolute native skill directory outside installed Power copies.
- **state_dir** (required): Absolute private state directory shared by this target's source writers.
- **bootstrap_id** (required): This bootstrap owner's 32-character lowercase hexadecimal ID.
- **model_map** (required): Absolute current model and effort steering file.
- **model_hash** (required): Approved SHA-256 of model_map.
- **expected_origin** (required): Confirmed fork URL for the existing promotion path.
- **crew_target** (required): Verified existing template or durable member, workspace and memory boundary.
- **managed_key** (required): Stable unique supported scheduler ownership key for this repository target.
- **job_name** (optional, default: "pstack-upstream-sync"): Name of the one restored job.

**Constraints for parameter acquisition:**
- If all required parameters are already provided, You MUST proceed to the Steps
- If any required parameters are missing, You MUST ask for them before proceeding
- When asking for parameters, You MUST request all parameters in a single prompt
- When asking for parameters, You MUST use the exact parameter names as defined

## Steps

### 1. Verify authority, identity and review

Establish the existing target and require the reviewed source workflow.

**Constraints:**
- You MUST inspect supported agent configuration and establish template, durable member ID if any, workspace and memory version.
- You MUST label a template/global-V1 selection accurately and preserve its memory boundary.
- You MUST require independent implementation and portability review of the exact source head before scheduler arming.
- You MUST preserve the original fork, official Power, model-map bytes and all accepted native links.
- You MUST NOT create identities or change protected configuration because bootstrap does not authorize those changes.

### 2. Finish the bootstrap-owned source update

Complete any authorized catch-up without starting a scheduled actor concurrently.

**Constraints:**
- You MUST acquire or resume only bootstrap_id using crew-gates.mjs lease-acquire.
- You MUST inspect source, remote sync/upstream, remote main, delivered checkout and native links independently.
- If source or delivery needs work, You MUST invoke sync-pstack-in-crew.sop.md with execution_kind manual and run_id bootstrap_id. That update procedure contains no schedule registration or triggering steps.
- You MUST complete dispositions, executable checks, review and accepted delivery before handing off source ownership.
- You MUST NOT start the daily job while this owner is updating because that would create concurrent source writers.

### 3. Release ownership before scheduler handoff

End the bootstrap source writer before creating or triggering the fresh scheduled writer.

**Constraints:**
- You MUST run crew-gates.mjs lease-release with state_dir and bootstrap_id after the source update converges. Already-released is acceptable only for this completed bootstrap run.
- You MUST verify its lease is absent and the canonical source worktree is clean before registration or triggering.
- You MUST stop bootstrap source writes after release. The next source writer is the scheduled run's fresh owner.
- You MUST NOT register or trigger while another lease exists because a different owner cannot safely acquire it.
- You MUST keep a blocked or incomplete bootstrap lease intact and return BLOCKED instead of handing it to another actor.

### 4. Register or reuse exactly one schedule

Restore the missing job through supported scheduler operations.

**Constraints:**
- You MUST deduplicate full supported scheduler configuration by name and repository target.
- You MUST use managed_by or add_managed_job with managed_key. A duplicate-key refusal is not permission to choose another key.
- You MUST render only static values in dev.kiro/crew/pstack-upstream-sync.prompt.md. Its sole procedure reference is the update-only SOP, and each wake generates a new owner ID.
- You MUST choose fresh execution deliberately so previous-result injection does not substitute for persistent run state or real receipts.
- You MUST use the existing crew_target rather than an ephemeral repair worker or another memory boundary.
- You MUST record daily 06:00 America/Los_Angeles as the restored default unless authoritative user settings establish another value.
- You MUST qualify up to 59 minutes of CLI jitter. Exact 06:00 requires supported strict_schedule registration.
- You MUST read back job ID, captured execution, memory, prompt target, timezone, enabled state and authoritative next run.
- You MUST NOT run an unresolved or differently targeted job because its capture must match the approved existing selection.

### 5. Trigger and verify one bounded execution

Run the restored job once after the bootstrap writer has ended.

**Constraints:**
- You MUST recheck that no bootstrap or competing source lease exists and that this job is not already running.
- You MUST trigger the one captured job through a supported interface. This is the only procedure authorized to issue that first verification trigger.
- You MUST read the authoritative run receipt and distinguish transport completion from semantic success, pending or BLOCKED.
- You MUST verify the scheduled run's fresh owner acquired and eventually released its own lease without assuming bootstrap_id.
- You MUST reread remote main, sync/upstream, delivered source and native skill bytes.
- You MUST verify effective scheduled loading before requesting any demonstrated protected admission change. Inspect the actual supported UI rather than prescribing a speculative global edit.
- You MUST NOT let the job invoke this bootstrap procedure because recurring runs must not register or trigger themselves.

### 6. Report and end bootstrap

Return verified configuration, receipts and any actual operator-only requirement.

**Constraints:**
- You MUST report before/after job IDs, capture, timezone, jitter, next run, source hashes, dispositions, validation, consumed bytes and rollback.
- You MUST preserve failures and unsupported interfaces without fabricating progress.
- You MUST keep unchanged daily updates quiet and leave ongoing source work to the existing recurring job.
- You MUST end this bootstrap procedure rather than starting another updater or repeating the trigger.

## Examples

A manual catch-up converges under bootstrap_id and releases its lease. Bootstrap verifies no writer remains, registers or reuses the one managed job, and triggers it once. The scheduled prompt runs only the update procedure under a new owner. Subsequent wakes do not reach bootstrap.

If a differently owned lease appears before the first trigger, bootstrap stops without deleting it. No scheduled writer starts concurrently.

## Troubleshooting

A retained bootstrap lease blocks a fresh scheduled owner by design. Complete or safely abandon the original source run before registration and triggering.

A duplicate managed key requires inspection of the existing job, not a second schedule.

A missing receipt requires authoritative job and artifact readback, not repeated triggering.
