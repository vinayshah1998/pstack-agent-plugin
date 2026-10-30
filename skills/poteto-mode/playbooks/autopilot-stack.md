### Autopilot-stack

Run `playbooks/autopilot-full.md` with the following overrides. The operator lands the PRs. No owner or coordinator merges, arms auto-merge, or closes a PR under this playbook.

1. **Stop at verified instead of merging.** Replace Autopilot-full step 5 with a handoff of PRs verified and green at their current heads. Report each exact head, base, verdict, required checks, and evidence. After handoff, nobody pushes without the operator's go. Every monitor or audit instruction names this file so it retains the no-merge rule. Unsupported unattended execution remains an explicit gap.
2. **Stack only real dependencies.** Independent PRs branch from trunk and remain independent. When a PR builds on another unmerged PR, base it on that parent's branch under **Size and stacks** in `playbooks/opening-a-pr.md`. Rebase a child onto the exact parent tip instead of trunk. Only the root rebases onto trunk.
3. **Keep one owner per branch during a restack.** The coordinator orders the dependency changes. Each branch's owner performs its own rebase, authorized push, and base retarget. A lower head change requires owners above it to reconcile in dependency order. Nobody else writes their branches. Follow Autopilot-full's remote-tip and explicit history-rewrite rules. Preserve a verdict only when `playbooks/shipping.md` proves patch identity or a lane's equivalent build output. Every new head still needs fresh required checks, mergeability readback, and the fresh verifier required by Autopilot-full step 4.

Choose Autopilot-full when independent PRs have explicit landing authority. Choose Autopilot-stack when the operator lands the work, whether it is independent or genuinely dependent.

**Reply.** Catch the operator up through **ketchup**. List every PR and its dependency, exact head, current verdict, and evidence. Link roots and tips for actual stacks. Record parked work and gaps. Report the verified handoff instead of merges.
