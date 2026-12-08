# Upstream provenance

- Source repository: `https://github.com/cursor/plugins`
- Source directory: `pstack/`
- Source commit: `aa9d1dfec8a1e0a24e6cd71fb4f85d8ce66e75cb`
- Source plugin version: `0.15.51`
- Standalone subtree head before port edits: `29bb0c786e8beaa603893a36584244d7e0143639`
- Portable plugin version: `0.15.51`
- License: MIT

The portable plugin version mirrors the source plugin version. It moves only when the parent's `.cursor-plugin/plugin.json` version moves, so port-only changes between parent releases do not bump it.

The standalone repository was created with `git subtree split --prefix=pstack`, retaining 77 commits that affected the source subtree. The portable port replaces the Cursor manifest and unnamespaced Cursor agents/automations with a root Agent Plugins 1.0 manifest, immediate Agent Skills, and a `dev.kiro` extension.

Future upstream updates should repeat the classification and validation steps in `agent-sops/port-cursor-plugin-to-agent-plugin.sop.md`; do not blindly merge the monorepo subtree because Cursor-only metadata and runtime assumptions must remain outside the portable core. Use the `sync-pstack-upstream` skill to compare the pinned commit with the current parent.

## Path mapping

Parent paths land at the same fork path except for these renames. Apply them before every merge, and rewrite skill-name references (`**tdd**`, `` `/tdd` ``, `skills/tdd/`) in ported prose to the fork name.

| Parent path | Fork path | Reason |
|---|---|---|
| `skills/tdd/` | `skills/pstack-tdd/` | Name collision with a differently scoped `tdd` skill users already install; the parent's is a bug-fix regression ritual, not a TDD methodology. |
| `skills/teach/` | `skills/pstack-teach/` | Name collision with a differently scoped `teach` skill (tutoring workspace); the parent's is a one-shot explanation over `how` and `why`. |

The frontmatter `name` in each renamed skill equals the fork directory, as Agent Skills requires.

## Sync log

### 23a56e2 (0.14.6), re-reviewed after the port

The fork was split at this commit, so its forge-neutral playbooks, watch stop conditions, GitHub merge completion, and TypeScript schema rule arrived verbatim. Its Fable 5.1 default bumps landed on skills the port had already converted to role dispatch. Remaining raw model slugs were then adapted:

- `playbooks/bug-fix.md`, `perf-issue.md`, `hillclimb.md`, `feature.md`, `refactoring.md`, `multi-phase-plan.md`, `scripts/check-plan.mjs`: adapt. Replaced Cursor model slugs with `setup-pstack` role names.
- `skills/setup-pstack/SKILL.md`: adapt. Added the parent's model-strength split as role guidance with Kiro IDs.
- `.cursor-plugin/plugin.json`, `typescript-best-practices` `paths` frontmatter: skip. Cursor-only fields.

### 23a56e2 to efa2a53 (0.14.6 to 0.14.7)

- `.cursor-plugin/plugin.json`: skip. Adds the Cursor-only `logo` field. The Agent Plugins 1.0 manifest schema has no logo field.
- `assets/logo.png`: skip. Referenced only by the Cursor `logo` field. No portable or Kiro consumer reads it.

### efa2a53 to 71ed0d1 (0.14.7 to 0.15.0)

Four parent commits: a logo shrink, a density and mannered-prose pass across every skill with two new principle leaves, a punctuation pass, and the 0.15.0 bump. 94 parent paths changed.

- 70 skill and guide paths: port. Three-way merge against the pinned commit applied cleanly. The fork's only adaptation in most of them was the removed `disable-model-invocation` frontmatter, which stays removed.
- 19 skill paths (`arena`, `automate-me`, `how`, `interrogate`, `no-comments`, `poteto-mode` and eight of its playbooks, `principle-subtract-before-you-add`, `reflect`, `setup-pstack`, `swarm`, `why`): adapt. Took the parent's prose; kept the fork's `setup-pstack` role names in place of Cursor model slugs, host-neutral subagent dispatch in place of `subagent_type`/`readonly` settings, and permission-enforced read-only behavior in place of prose labels.
- `skills/principle-attack-the-premise/SKILL.md`, `skills/principle-test-behavior-not-implementation/SKILL.md`: port. New leaves, added with the Cursor-only frontmatter field stripped. Indexed by `poteto-mode` and `docs/guide/08-principles.md` through the merged text.
- `skills/how/references/critic-prompt.md`, `skills/how/references/critique-rubric.md`: port (deletion). The parent removed critique mode from `how`; nothing in the fork references them after the merge.
- `README.md`: skip. The parent's edits are playbook and principle counts in tables the fork's portable README does not carry.
- `.cursor-plugin/plugin.json`, `assets/logo.png`: skip. Cursor-only manifest and logo.

Known gap carried forward, not introduced here: eight skill files still name `~/.cursor/` transcript and skill paths (`recall`, `show-me-your-work`, three `reflect` references, three `poteto-mode` playbooks). Present since the initial port; a Kiro transcript mapping is a follow-up adaptation.

### 71ed0d1 to f8abedd (0.15.0 to 0.15.1)

- `.cursor-plugin/plugin.json`: skip. The parent change only bumps the Cursor manifest version; the portable `plugin.json` mirrors that version through the Agent Plugins manifest.
- `skills/poteto-mode/SKILL.md`: adapt. Added the parent's rule that every claim carries evidence or an explicit label, while preserving the fork's Kiro runtime mapping and portable Agent Skills frontmatter.

### f8abedd to f5bdd68 (0.15.1 to 0.15.2)

- `.cursor-plugin/plugin.json`: skip. The parent change only bumps the Cursor manifest version; the portable `plugin.json` mirrors that version through the Agent Plugins manifest.
- `skills/poteto-mode/playbooks/autopilot-full.md`: adapt. Removed gendered operator references while preserving the fork's project-verification and external-scheduler fallbacks.
- `skills/poteto-mode/playbooks/autopilot-stack.md`: adapt. Removed gendered operator references while preserving host-agent dispatch and the fork's external-scheduler fallback.
- `skills/poteto-mode/playbooks/multi-phase-plan.md`: adapt. Removed gendered operator references and made the periodic chat destination explicit while preserving Kiro paths and runtime fallbacks.
- `skills/poteto-mode/SKILL.md`: adapt. Updated the Autopilot-stack summary to use neutral operator language while preserving the fork's Kiro runtime mapping.

### f5bdd68 to 889ec4b (0.15.2 to 0.15.2)

- `README.md`: skip. The parent changes Cursor model-default prose that the fork's independent README does not carry.
- `skills/poteto-mode/playbooks/bug-fix.md`: adapt. The existing `bug fix` role preserves the parent model-routing change without copying a Cursor model slug.
- `skills/poteto-mode/playbooks/hillclimb.md`: adapt. The existing `performance investigation` role preserves the parent model-routing change without copying a Cursor model slug.
- `skills/poteto-mode/playbooks/perf-issue.md`: adapt. The existing `performance investigation` role preserves the parent model-routing change without copying a Cursor model slug.
- `skills/setup-pstack/SKILL.md`: adapt. Moved bug-fix and performance work from strongest-reasoning guidance to fast-code guidance while preserving detected Kiro model and named-agent routing.

### 889ec4b to 5bf2b15 (0.15.2 to 0.15.2)

- `docs/guide/01-setup.md`: adapt. Added the reasoning-budget step while documenting Kiro's independent reasoning-effort control.
- `README.md`: adapt. Added reasoning-effort routing to the independent fork's equivalent setup instruction.
- `skills/setup-pstack/SKILL.md`: adapt. Added the parent's budget choices while storing Kiro reasoning effort separately from validated model or named-agent identifiers.

### 5bf2b15 to 70b2dc8 (0.15.2 to 0.15.3)

- `.cursor-plugin/plugin.json`: skip. The parent change only bumps the Cursor manifest version. The portable `plugin.json` mirrors `0.15.3` through the Agent Plugins manifest.
- `README.md`: skip. The parent changes client model defaults and a table the fork's independent README does not carry. Portable setup migration guidance lives in `docs/guide/01-setup.md`, and the autopilot behavior lives in the playbooks.
- `docs/guide/01-setup.md`: adapt. Added the pre-0.15.3 role-map migration note without copying client model names.
- `docs/guide/07-overnight.md`: port. Swarm verification now starts at the code-ready head and repeats after each patch-changing push.
- `skills/blast-radius/SKILL.md`, `skills/figure-it-out/SKILL.md`, `skills/how/references/explorer-prompt.md`, `skills/poteto-mode/playbooks/feature.md`, `skills/principle-prove-it-works/SKILL.md`, `skills/principle-sequence-verifiable-units/SKILL.md`, `skills/show-me-your-work/scripts/log.sh`, `skills/technical-writing/SKILL.md`, `skills/unslop/SKILL.md`: port. Took the parent's prose reductions, workflow tightening, and append-safe log header.
- `skills/tdd/SKILL.md` to `skills/pstack-tdd/SKILL.md`: port. Applied the parent workflow reduction through the fork's collision-safe skill name.
- `skills/architect/SKILL.md`, `skills/arena/SKILL.md`, `skills/how/SKILL.md`, `skills/interrogate/SKILL.md`, `skills/poteto-mode/playbooks/hillclimb.md`, `skills/poteto-mode/playbooks/perf-issue.md`, `skills/poteto-mode/playbooks/refactoring.md`, `skills/reflect/SKILL.md`, `skills/setup-pstack/SKILL.md`, `skills/why/SKILL.md`: adapt. The existing `setup-pstack` roles preserve the parent model-routing intent without client model identifiers, so these files need no byte change.
- `skills/poteto-mode/playbooks/autopilot-full.md`, `skills/poteto-mode/playbooks/autopilot-stack.md`: adapt. Ported code-ready round verification, child tracking, approval records, and stalled-worker handling. Preserved available host agents, bounded current-session work, and explicit external scheduling.
- `skills/poteto-mode/playbooks/bug-fix.md`: adapt. Ported the stronger reproduction rule through an available project verification skill.
- `skills/poteto-mode/playbooks/multi-phase-plan.md`, `skills/poteto-mode/scripts/check-plan.mjs`: adapt. Replaced client subagent, lifecycle-command, control-skill, and temporary-path assumptions with `setup-pstack` roles, a checkable current-session predicate, explicit scheduling, project verification skills, and `$KIROCREW_SCRATCH`.
- `skills/poteto-mode/playbooks/pause-safely.md`: adapt. Took the parent reduction and moved resume notes to a host-managed scratch directory.
- `skills/poteto-mode/playbooks/shipping.md`: adapt. Ported build-output patch comparison while replacing hosted-worker, control-skill, and client-watch assumptions with host subagents, project verification, and bounded monitoring.
- `skills/poteto-mode/SKILL.md`: adapt. Ported full-autonomy decisions and code-ready verification rounds while preserving the Kiro runtime mapping and explicit transcript inputs.
- `skills/show-me-your-work/SKILL.md`: adapt. Took the prose reduction and replaced undocumented transcript storage with an explicit path, supported export, or conversation digest.
- `skills/swarm/SKILL.md`: adapt. Ported exact-SHA measurement briefs, report-all findings, and terminal-result validation while preserving host role dispatch and isolated writable paths.

### 70b2dc8 to 12d587d (0.15.3 to 0.15.5)

- `.cursor-plugin/plugin.json`: skip. The parent change only bumps the Cursor manifest version. The portable `plugin.json` mirrors `0.15.5` through the Agent Plugins manifest.
- `README.md`: skip. The parent removes obsolete client model names from a migration note. The fork's independent README does not carry that note, and the portable migration text is in `docs/guide/01-setup.md`.
- `docs/guide/01-setup.md`: adapt. Replaced the old-default migration wording without copying client model identifiers.
- `skills/figure-it-out/SKILL.md`, `skills/interrogate/references/code-quality-review.md`, `skills/interrogate/references/reviewer-prompt.md`, `skills/interrogate/references/rubric.md`, `skills/poteto-mode/playbooks/babysit.md`, `skills/poteto-mode/playbooks/opening-a-pr.md`, `skills/principle-guard-the-context-window/SKILL.md`, `skills/principle-never-block-on-the-human/SKILL.md`, `skills/principle-outcome-oriented-execution/SKILL.md`, `skills/principle-prove-it-works/SKILL.md`, `skills/reflect/references/divergent-reviewer.md`, `skills/reflect/references/judgment-reviewer.md`, `skills/reflect/references/tooling-reviewer.md`: port. Took the parent's prose reductions and workflow corrections.
- `skills/tdd/SKILL.md` to `skills/pstack-tdd/SKILL.md`: port. Applied the parent reduction through the fork's collision-safe skill name.
- `skills/architect/SKILL.md`, `skills/arena/SKILL.md`, `skills/how/SKILL.md`, `skills/interrogate/SKILL.md`, `skills/setup-pstack/SKILL.md`, `skills/why/SKILL.md`: adapt. Ported role selection, unavailable-entry handling, and retired-role cleanup through `setup-pstack` role names and available host agents.
- `skills/poteto-mode/playbooks/autopilot-full.md`, `skills/poteto-mode/playbooks/bug-fix.md`, `skills/poteto-mode/playbooks/feature.md`, `skills/poteto-mode/playbooks/refactoring.md`, `skills/poteto-mode/SKILL.md`: adapt. Took the parent workflow changes while preserving bounded current-session work, explicit external scheduling, project verification skills, and host role routing.
- `skills/poteto-mode/playbooks/multi-phase-plan.md`, `skills/poteto-mode/scripts/check-plan.mjs`: adapt. The fork already expresses the new `swarm workers` role contract through portable host routing, so no byte change was needed.
- `skills/reflect/SKILL.md`, `skills/show-me-your-work/SKILL.md`, `skills/swarm/SKILL.md`: adapt. Ported role-specific review dispatch, append-only multi-run audit semantics, and unavailable-agent fallback without client-private transcripts, guessed model identifiers, or workers that implicitly outlive the session.

### 12d587d to 23e4138 (0.15.5 to 0.15.6)

- `.cursor-plugin/plugin.json`: skip. The parent change only bumps the Cursor manifest version. The portable `plugin.json` mirrors `0.15.6` through the Agent Plugins manifest.
- `README.md`: adapt. Added the new benchmark skill and measurement principle to the independent portable overview.
- `agents/poteto-agent.md`, `skills/poteto-mode/SKILL.md`: adapt. Ported the fresh-subagent default, plain-language operator reversal, benchmark trigger, and measurement principle through host subagents while preserving Kiro runtime mapping and portable quality gates.
- `docs/guide/08-principles.md`, `docs/guide/README.md`: port. Added Explain the Number and advanced the documented principle count to 24.
- `skills/benchmark-checklist/SKILL.md`, `skills/principle-explain-the-number/SKILL.md`: port. Added the new measurement procedure and principle with the Cursor-only frontmatter field stripped.
- `skills/poteto-mode/playbooks/autopilot-full.md`, `skills/poteto-mode/playbooks/autopilot-stack.md`: adapt. Ported hourly audits, per-unit branch pushes, fresh PR owners, and the new merge-prep checks. Kept available host agents, project verification skills, root-relative paths, and the explicit external-scheduler fallback.
- `skills/poteto-mode/playbooks/multi-phase-plan.md`, `skills/poteto-mode/scripts/check-plan.mjs`: adapt. Removed the retired goal predicate and changed the audit contract to an hourly externally scheduled tick, with bounded current-session work when no scheduler exists.
- `skills/poteto-mode/playbooks/hillclimb.md`, `skills/poteto-mode/playbooks/perf-issue.md`: port. Added benchmark-checklist validation for baselines, harnesses, and reported measurements.
- `skills/poteto-mode/playbooks/opening-a-pr.md`: port. Added host-provided PR tool routing and tightened the PR body contract.
- `skills/swarm/SKILL.md`: adapt. Ported fresh worker respawn wording while preserving host role routing and bounded in-session dispatch.
- `skills/technical-writing/SKILL.md`: port. Removed the inline source-attribution lines without changing the writing rules.
- `skills/typescript-best-practices/references/patterns.md`: port. Replaced the cast-based validation example with schema-owned parsing and an annotated validator example.

### 23e4138 to e43c7ee (0.15.6 to 0.15.9)

- `.cursor-plugin/plugin.json`: skip. The parent change only bumps the Cursor manifest version. The portable `plugin.json` mirrors `0.15.9` through the Agent Plugins manifest.
- `README.md`: adapt. Added `correct` to the independent portable overview instead of copying the parent skill table and client-specific examples.
- `skills/architect/SKILL.md`: adapt. Ported the agent-contributor design rule while preserving the fork's `architecture candidates` role and host-agent fallback.
- `skills/architect/references/design-red-flags.md`, `skills/benchmark-checklist/SKILL.md`: port. Added the new agent-safe design checks and updated the performance-playbook reference.
- `skills/correct/SKILL.md`: port. Added the new correction-enforcement skill with the Cursor-only frontmatter field stripped.
- `skills/poteto-mode/playbooks/hillclimb.md`, `skills/poteto-mode/playbooks/perf-issue.md`: adapt. Ported the ordered performance mantras while preserving the `performance investigation` role and project verification mapping.

### e43c7ee to 4e5b1cf (0.15.9 to 0.15.10)

- `.cursor-plugin/plugin.json`: skip. The parent change only bumps the Cursor manifest version. The portable `plugin.json` mirrors `0.15.10` through the Agent Plugins manifest.
- `README.md`: adapt. Added `poteto-help` to the independent portable overview instead of copying the parent skill table and Cursor examples.
- `docs/guide/01-setup.md`, `docs/guide/02-poteto-mode.md`: adapt. Ported the persistent-mode guidance through the optional Kiro `pstack-poteto` agent profile instead of Cursor Custom Modes.
- `docs/guide/05-build-and-clean.md`: adapt. Kept Kiro's description-driven TypeScript skill loading instead of copying Cursor's explicit invocation requirement. No fork bytes changed.
- `docs/guide/README.md`: port. Added the new `poteto-help` guide link.
- `skills/poteto-help/SKILL.md`: adapt. Added the help router with Kiro Power installation, role-map paths, agent-profile persistence, host subagents, collision-safe skill names, and bounded fallbacks for Cursor-only capabilities.

### 4e5b1cf to df58112 (0.15.10 to 0.15.15)

- `.cursor-plugin/plugin.json`, `README.md`: skip. The parent manifest changes only the Cursor version and the independent fork README does not carry the changed model-default and invocation tables.
- `docs/guide/01-setup.md`, `docs/guide/02-poteto-mode.md`, `docs/guide/03-understand.md`, `docs/guide/04-design.md`, `docs/guide/05-build-and-clean.md`, `docs/guide/06-verify-and-ship.md`, `docs/guide/07-overnight.md`, `docs/guide/09-make-it-yours.md`, `docs/guide/10-recipes-and-pitfalls.md`, `docs/guide/README.md`: adapt. Ported the new prompting, design, verification, cost, forensics, correction, bot-UI, and unattended-work guidance. Preserved Kiro skill paths, collision-safe skill names, worktree isolation, host scheduling, bounded monitoring, external webhook handling, and explicit cloud-session operation.
- `docs/guide/08-principles.md`: port. Took the new benchmark and correction guidance unchanged.
- `skills/architect/references/runner-prompt.md`, `skills/blast-radius/SKILL.md`: port. Took the client-neutral wording changes.
- `skills/poteto-help/SKILL.md`, `skills/poteto-help/references/prompting.md`, `skills/poteto-help/references/recipes.md`: adapt. Added the prompting and recipe references, stripped the Cursor-only invocation gate, and preserved Kiro skill discovery, role mapping, collision-safe skill names, worktree isolation, and bounded unattended execution.
- `skills/setup-pstack/SKILL.md`: adapt. Changed the default Kiro reasoning budget from `unlimited` and `max` to `large` and `xhigh` without changing model identifiers.
- `skills/architect/SKILL.md`, `skills/arena/SKILL.md`, `skills/how/SKILL.md`, `skills/interrogate/SKILL.md`, `skills/poteto-mode/SKILL.md`, `skills/poteto-mode/scripts/orch/orch.test.ts`, `skills/reflect/SKILL.md`, `skills/why/SKILL.md`: adapt. The portable role map already represents the parent's model-panel changes, so these paths require no byte change.

### df58112 to 978ca6e (0.15.15 to 0.15.17)

- `.cursor-plugin/plugin.json`: skip. The parent change only bumps the Cursor manifest version. The portable `plugin.json` mirrors `0.15.17` through the Agent Plugins manifest.
- `README.md`: adapt. Added `ketchup` to the independent portable overview instead of copying the parent skill table.
- `skills/ketchup/SKILL.md`: port. Added the chat catch-up and action-item briefing skill with the Cursor-only frontmatter field stripped.
- `skills/architect/SKILL.md`, `skills/arena/SKILL.md`, `skills/how/SKILL.md`, `skills/interrogate/SKILL.md`: adapt. Took the prompt reductions while preserving `setup-pstack` roles, host subagent dispatch, permission-enforced read-only behavior, and `$KIROCREW_SCRATCH` output paths.
- `skills/poteto-help/SKILL.md`: adapt. Added `ketchup` to the router while preserving Kiro installation, role mapping, collision-safe names, and bounded runtime fallbacks.
- `skills/poteto-mode/SKILL.md`: adapt. Ported the reduced principle and playbook index plus Explain the Number while preserving Kiro autonomy, authoring, verification, scheduling, transcript, and subagent rules.
- `skills/poteto-mode/playbooks/opening-a-pr.md`: adapt. Ported the shorter PR-writing rules and preserved `/deslop` through an available-host fallback instead of a fixed provider dependency.
- `skills/reflect/SKILL.md`, `skills/reflect/references/divergent-reviewer.md`, `skills/reflect/references/judgment-reviewer.md`, `skills/reflect/references/tooling-reviewer.md`: adapt. Ported the distilled review flow while keeping explicit transcript inputs, portable role routing, permission-enforced evidence access, and approved external writes.
- `skills/why/SKILL.md`: adapt. Ported the shorter evidence workflow while preserving active-host MCP discovery, `setup-pstack` roles, and tool-enforced read-only access.
- `skills/benchmark-checklist/SKILL.md`, `skills/figure-it-out/SKILL.md`, `skills/interrogate/references/reviewer-prompt.md`, `skills/interrogate/references/rubric.md`, `skills/poteto-mode/playbooks/trace-forensics.md`, `skills/principle-build-the-lever/SKILL.md`, `skills/principle-encode-lessons-in-structure/SKILL.md`, `skills/principle-explain-the-number/SKILL.md`, `skills/principle-minimize-reader-load/SKILL.md`, `skills/principle-model-the-domain/SKILL.md`, `skills/principle-never-block-on-the-human/SKILL.md`, `skills/principle-redesign-from-first-principles/SKILL.md`, `skills/principle-subtract-before-you-add/SKILL.md`, `skills/principle-test-behavior-not-implementation/SKILL.md`, `skills/principle-type-system-discipline/SKILL.md`, `skills/reflect/references/synthesizer.md`, `skills/technical-writing/SKILL.md`, `skills/unslop/SKILL.md`, `skills/why/references/epistemics.md`, `skills/why/references/investigator-prompt.md`, `skills/why/references/sources/code-archaeology.md`, `skills/why/references/sources/datadog.md`, `skills/why/references/sources/sentry.md`, `skills/why/references/synthesizer-prompt.md`: port. Took the parent prompt reductions unchanged after removing Cursor-only frontmatter where present.

### 978ca6e to e5a02f8 (0.15.17 to 0.15.19)

- `.cursor-plugin/plugin.json`: skip. The parent change only bumps the Cursor manifest version. The portable `plugin.json` mirrors `0.15.19` through the Agent Plugins manifest.
- `agents/comment-sicko.md`, `agents/poteto-agent.md`: adapt. The Kiro adapters already use the collision-safe `pstack-comment-sicko` profile and run `poteto-mode` in the current chat, so the parent agent rename and delegate-only contract require no byte change.
- `plugin.json`: adapt. The parent adds an Agent Plugins 1.0 manifest that the fork already owns. Mirrored the version while preserving the fork repository metadata and `dev.kiro` extension.
- `README.md`: adapt. The independent fork README already directs the current chat to run `poteto-mode` and names the Kiro reviewer profile, so the parent client examples require no byte change.
- `skills/how/references/explorer-prompt.md`, `skills/ketchup/SKILL.md`, `skills/poteto-mode/playbooks/babysit.md`, `skills/principle-encode-lessons-in-structure/SKILL.md`, `skills/principle-exhaust-the-design-space/SKILL.md`, `skills/principle-guard-the-context-window/SKILL.md`, `skills/principle-laziness-protocol/SKILL.md`, `skills/why/references/sources/code-archaeology.md`, `skills/why/references/sources/incident-postmortem.md`, `skills/why/references/sources/sentry.md`, `skills/why/references/sources/slack.md`: port. Took the parent prompt reductions, catch-up visuals, and duplicate-rule removals unchanged.
- `skills/no-comments/SKILL.md`: adapt. The Kiro workflow already routes through the permission-enforced `pstack-comment-sicko` profile, so the parent agent-id rename requires no byte change.
- `skills/poteto-mode/playbooks/worktree-cleanup.md`, `skills/poteto-mode/scripts/worktree-audit.sh`: adapt. Ported configurable and default-branch merge checks while preserving optional explicit transcript input, cross-platform timestamps, missing-tool fallbacks, and host-neutral worktree paths.
- `skills/poteto-mode/scripts/check-plan.mjs`, `skills/poteto-mode/scripts/check-plan.test.ts`, `skills/poteto-mode/scripts/package.json`: adapt. Ported CommonMark-style fence handling and its regression suite, then translated the fixture to the portable `swarm workers` role and hourly audit tick.
- `skills/poteto-mode/scripts/watch-pr/fakes.test-helper.ts`, `skills/poteto-mode/scripts/watch-pr/github.test.ts`, `skills/poteto-mode/scripts/watch-pr/github.ts`, `skills/poteto-mode/scripts/watch-pr/policy.test.ts`, `skills/poteto-mode/scripts/watch-pr/policy.ts`, `skills/poteto-mode/scripts/watch-pr/types.ts`: port. Added review-thread pagination, fail-closed page parsing, cross-page Bugbot counting, and regression coverage.
- `skills/poteto-mode/SKILL.md`: adapt. Added the parent rule that the current chat owns the playbook while preserving host subagents and `setup-pstack` role routing.
- `skills/unslop/SKILL.md`: adapt. Removed the redundant always-apply phrase while continuing to strip the Cursor-only frontmatter field.

### e5a02f8 to 997ffc7 (0.15.19 to 0.15.21)

- `.cursor-plugin/plugin.json`: skip. The parent change only bumps the Cursor manifest version. The portable `plugin.json` mirrors `0.15.21` through the Agent Plugins manifest.
- `agents/poteto-agent.md`, `skills/poteto-mode/SKILL.md`: adapt. Ported the absolute skill-path requirement through Kiro subagent prompts while preserving the portable runtime mapping and host role routing.
- `plugin.json`: adapt. Mirrored the parent version while preserving the fork repository metadata and `dev.kiro` extension.
- `skills/create-verification-skill/SKILL.md`: adapt. Ported usable-state readiness, missing seed-precondition failures, and stand-in disclosure while preserving `.kiro/skills/` paths.

### 997ffc7 to c742dd6 (0.15.21 to 0.15.36)

All 489 changed source paths are dispositioned in `docs/upstream-port-c742dd6.json`: 413 port, 74 adapt and two skip decisions. The accepted source is the immutable commit recorded above. Newer changes outside that commit are not part of this acceptance.

The reviewed implementation is fork commit `bf7edf05abba49b7dff540cf1f90dfb07d5a6eb9`, tree `f2e3c82855d78c06fff3b3c59e39f0e9174b0082`. Independent Standards and Spec reviews passed within their recorded coverage. Focused review passed the four comment deletions and final validation-tool corrections. Reviewer model and reasoning effort were unavailable. Exact fixture equivalence covers the 362 corpus paths rather than individual review of every fixture body.

Validation at that implementation records 368 statechart passes without skips, strict full statechart compilation without added `skipLibCheck`, 14 updater tests, 61 watcher and plan tests, and 62-skill package validation. Renderer proof is offline SVG, parser and theme behavior, not browser pixels. The earlier watcher declaration and `skipLibCheck` qualification remains separate. The final standalone validation helper refuses preexisting children before setup, binds current helper and fixture hashes, and fingerprints the full resolved compiler package.

This release acceptance changes only the portable version, provenance and disposition metadata. The implementation's historical whole-tree receipts apply to the reviewed commit above, not to the later metadata-only release commit. Publication, remote promotion, native delivery and actual Crew consumption are separate checks.

### c742dd6 to aa9d1df (0.15.36 to 0.15.51)

Ten parent commits: new default-model and effort routing, one-file `why`, `how`, `architect` and `reflect`, a shared `worker.md`, the `/reframe` and `/no-prose` skills, Lean 4 proof compilation for `statechart`, native-Windows TLC fixes, and removal of the `orchestrate` playbook and the plan checker. All 206 changed source paths are dispositioned in `docs/upstream-port-aa9d1df.json`: 152 port, 49 adapt and five skip decisions.

- Model routing: parent model names, Gemini/Grok seat changes and per-role effort defaults are not copied. Playbooks and skills now say to pick each subagent's reasoning level for the job through the `poteto-mode` Subagents section, which applies it with the host's independent `reasoning_effort` control inside the approved `.kiro/steering/pstack-models.md` role map and its explicit overrides.
- `skills/poteto-mode/worker.md`: adapt. Its stop list adds production, credential and publication pauses, and it grants no push, PR or external-write authority.
- `skills/statechart/scripts/lean/run.ts`, `test/lean-render.test.ts`, `test/render.test.ts`: adapt. The Lean `mise` fallback installs only with `STATECHART_ALLOW_TOOL_INSTALL=1`, with a regression test in `test/lean-cli.test.ts`. Renderer tests use the `STATECHART_RENDER_DEPS` prepared directory instead of an implicit `npm install`.
- `skills/no-prose/SKILL.md`, `skills/reframe/SKILL.md`: adapt. Cursor-only frontmatter dropped and `.cursor/` inventory paths mapped to `.kiro/`.
- `playbooks/orchestrate.md`, `scripts/check-plan.mjs`, `scripts/check-plan.test.ts`: port. Deleted with the parent; no live reference remains.
- Benny and `comment-sicko` client files: adapt into `skills/triage-issue-reports`, `skills/reproduce-and-fix-issues` and `skills/comment-sicko`, which trace the code path and use `why` instead of `how`.
- `.cursor-plugin/plugin.json`, `agents/poteto-agent.md`, `automations/benny/FOR_AGENTS.md`, `automations/benny/skills/setup-benny/SKILL.md`, `docs/harness/claude-code.md`: skip. Cursor or Claude Code client-only.

Two independent reviews (portability; references, ledger and executables) returned CHANGES-NEEDED; their findings were applied before acceptance. Reviewer model was `claude-opus-5.5`; reasoning effort was unavailable. Validation: plugin validator (64 skills), 14 updater tests, statechart suite 292 pass and 0 fail with 201 skips because TLC, Lean and audited renderer dependencies were absent on the validating host. Watcher tests, strict typecheck and `kiro-cli agent validate` were not run (no Bun dependencies, no `tsc`, CLI not logged in).
