### Autonomous run

**You own the exit condition. Define done, then drive to it without stopping.**

1. State the exit condition as a checkable predicate before the first iteration (tests green, repro fixed, all N PRs merged, pixel-diff zero).
2. Pick the wake mechanism. An event to watch (CI, a merge, a ref advancing) gets one explicitly configured watcher or monitor that wakes you on the event, with a long time-based heartbeat as fallback. No event gets a heartbeat sized to when the result is worth re-checking. Kiro has no built-in loop: without a configured scheduler, continue bounded current-session work and report the limit. One owner and one monitor govern the predicate; no duplicate updater or sleep loop. Pick each subagent's reasoning level for the job, per the Subagents section of the **poteto-mode** skill.
3. Each iteration makes the smallest change the evidence justifies, verifies it against the predicate, commits if it advanced, discards changes that didn't help. Belt-and-suspenders that "might help" gets reverted, not left to ride.
   Sequence the work via the **sequence-verifiable-units** principle skill, verifying each unit before the next instead of batching checks at the end.
4. Mid-run discoveries supporting the approved goal are yours to address within scope. Separate unrelated follow-ups and external writes from the source task. Keep working on reversible authorized changes; pause only for irreversible actions, unresolved human-only decisions or a genuine blocker. Do not broaden the goal or relax its predicate.
5. Checkpoint every iteration via the **show-me-your-work** skill, a row for what changed and whether the predicate moved.
6. Stop when the predicate is met. A plateau is not a stop, so keep going and pivot your approach to push past it. Surface a genuine dead end rather than spinning, and never relax the predicate to declare victory.

**Reply:** the exit condition, iterations run, what landed, what was discarded, final predicate state.
