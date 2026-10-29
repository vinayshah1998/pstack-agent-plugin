# Crew updater safety gates

## Usage sketch

The scheduled agent performs semantic porting. A source-owned command owns deterministic checks and installation links. The agent acquires one persistent writer lease before editing. It retains the lease across bounded units, validation, promotion and installation readback. A different owner cannot acquire that lease. A retry with the same owner can resume without replacing it.

The command accepts these operations:

- `lease-acquire --state-dir <absolute-path> --owner <run-id>` creates or resumes an exclusive lease.
- `lease-release --state-dir <absolute-path> --owner <run-id>` releases only that owner's lease.
- `inventory --fork <path> --upstream <path>` emits one record per changed source path, including its mapped fork path, review unit, content class and executable flag.
- `check-dispositions --inventory <json-path> --dispositions <json-path> --fork <path> --upstream <path>` recomputes the real source delta and rejects missing, duplicate, extra or blocked dispositions and wrong source identities.
- `inspect-delivery --fork <path> --installed-fork <path> --upstream <path> --expected-origin <url> --destination <path>` reports source, remote sync, remote main, delivered checkout and native links independently.
- `reconcile-delivery` with the same arguments reports pending work without mutation. Add `--apply --state-dir <path> --owner <run-id> --model-map <path> --expected-model-hash <sha256>` to fast-forward a clean accepted delivery and create missing links. It never publishes or promotes a remote ref.
- `preflight --fork <path> --upstream <path> --installed-fork <path> --expected-origin <url> --model-map <path> --expected-model-hash <sha256>` verifies clean source and installation checkouts, named sync/upstream branch, remote identity, promotion state and exact model-map bytes.
- `links --fork <path> --destination <path>` plans immediate skill links.
- `links --fork <path> --destination <path> --apply --state-dir <path> --owner <run-id>` creates missing links only after the complete plan has no collisions.

## Data shapes

`Inventory` contains the immutable source identity, checker fingerprint and ordered `paths`. Every path has `sourcePath`, `targetPath`, `change`, `contentClass`, `reviewUnit` and `executable`. Corpus fixtures share one review unit but keep separate path records. Executable fixtures retain their executable flag.

`Dispositions` contains `inventoryFingerprint`, `sourceCommit` and `paths`. Each path record has `sourcePath`, `targetPath`, `disposition` and `reason`. The allowed decisions are port, adapt, skip and block. A block stops acceptance. Completeness is a mechanical gate; a human or independent reviewer must still verify semantic judgment.

`WriterLease` contains a schema version and owner run ID. Its directory is acquired with exclusive mkdir. The lease survives a short command's exit. Neither a different owner nor an incomplete lease is reclaimed automatically. The owner must resume explicitly; an abandoned lease requires operator reconciliation rather than deleting an active lock.

`LinkPlan` contains a canonical source root, destination and ordered records. A record is keep, create or collision. The tool never replaces a destination. It rejects a collision before creating any links. If another actor creates a destination between planning and applying, exclusive symlink creation stops without overwriting it. A retry keeps already-created correct links and still refuses the conflicting entry.

## Design alternatives

A kernel flock around each short tool invocation releases between agent edits. It cannot protect the whole semantic run. A nested model process held behind flock would add another writer and lifecycle dependency. Neither fits the authorized single-updater design.

A persistent directory lease covers the whole agent run with no background process. It trades automatic stale-lock deletion for explicit, safe resumption. The scheduler's in-flight check remains an additional guard, not the only one. Heavy builds use a separate bounded flock because their subprocess lifetime is a single operation.

## Bootstrap and recurring ownership

`agent-sops/sync-pstack-in-crew.sop.md` performs one update. Its scheduled entrypoint has no registration or scheduled-job triggering steps. A manual source owner may use the same core without claiming a scheduled execution.

`agent-sops/bootstrap-pstack-in-crew.sop.md` alone owns schedule restoration and the first verification trigger. It completes the bootstrap source run and releases that owner's lease before registration or triggering. The recurring prompt selects only the update procedure and allocates a fresh owner per wake. A retained bootstrap lease blocks handoff rather than being assumed by the next actor.

Directory arguments must be absolute and are lexically normalized before their final component is inspected. Destination and state directory symlinks are refused before writes, including trailing-slash and dot spellings. Existing source-target aliases remain valid when their filesystem canonical directory matches. Divergent maintenance ancestry is a blocked delivery state even if accepted main is already installed.

## Decision and limits

Use the persistent lease and one small CLI. Keep publication, scheduler authoring, credentials, profile admission and semantic judgment outside it. The CLI writes no provenance or version and never pushes. All source edits remain in a dedicated maintenance worktree.

The sketch was checked locally against the installed architect red flags. The earlier classic-v2 checkpoint reviewer launches failed before execution. The parent later obtained capability-enforced plan and implementation reviews with unavailable model and effort. Implementation review blocked the first unit on writable-boundary spelling and bootstrap recursion. The targeted correction has isolated regression and lease-handoff proof, but remains unpublished until fresh review. Local Git fixtures model refs and real checkout merges; they do not prove live GitHub push, promotion or scheduled execution.
