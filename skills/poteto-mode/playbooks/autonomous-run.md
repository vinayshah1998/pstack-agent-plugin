### Autonomous run

Resolve each subagent's model and independent effort through the approved role map, including explicit model-specific overrides. Use speed only when the host exposes it independently and the user scope permits it; otherwise report the control unavailable and keep identifiers unchanged.

**You own the exit condition. Define done, then drive to it without stopping.**

1. State the exit condition as a checkable predicate before the first iteration (tests green, repro fixed, all N PRs merged, pixel-diff zero).
2. Use a supported explicitly configured watcher/scheduler for an event and a bounded heartbeat when needed. On Kiro, do not imply Cursor's built-in loop exists. Without durable support, continue bounded current-session work and report the limit. One owner and one existing monitor govern the predicate; no duplicate updater or sleep loop.
3. Each iteration makes the smallest change the evidence justifies, verifies it against the predicate, commits if it advanced, discards changes that didn't help. Belt-and-suspenders that "might help" gets reverted, not left to ride.
   Sequence the work via the **sequence-verifiable-units** principle skill, verifying each unit before the next instead of batching checks at the end.
4. Mid-run discoveries supporting the approved goal are yours to address within scope. Separate unrelated follow-ups and external writes from the source task. Keep working on reversible authorized changes; pause only for irreversible actions, unresolved human-only decisions or a genuine blocker. Do not broaden the goal or relax its predicate.
5. Checkpoint every iteration via the **show-me-your-work** skill, a row for what changed and whether the predicate moved.
6. Stop when the predicate is met. A plateau is not a stop, so keep going and pivot your approach to push past it. Surface a genuine dead end rather than spinning, and never relax the predicate to declare victory.

**Reply:** the exit condition, iterations run, what landed, what was discarded, final predicate state.
