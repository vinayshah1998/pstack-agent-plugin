# Recurring update prompt

Perform one recurring source update, then end this invocation. Do not create, modify or trigger scheduled jobs. All listed static values must already be verified by the caller.

At this wake, generate a new 32-character lowercase hexadecimal run_id. Reuse an owner ID only for an explicitly authorized retry of that same run. If an earlier lease exists, preserve it and return BLOCKED rather than assuming its owner's identity.

Run only the source update procedure at {{maintenance_repo}}/agent-sops/sync-pstack-in-crew.sop.md. Its parameters are maintenance_repo={{maintenance_repo}}, upstream_repo={{upstream_repo}}, delivered_repo={{delivered_repo}}, native_skills={{native_skills}}, state_dir={{state_dir}}, run_id=the ID generated for this wake, model_map={{model_map}}, model_hash={{model_hash}}, expected_origin={{expected_origin}}, crew_target={{crew_target}} and execution_kind=scheduled.

Read the update procedure and adapted poteto-mode instructions from the confirmed source checkout through existing authorized filesystem access. Use one updater and retain its owner ID on this run's retries. Inspect remote refs, promotion, delivered checkout and links even when source status says up-to-date. Port intent per path while grouping related authored, generated and fixture families. Preserve licensing, collision-safe names, the official Power and exact model/effort bytes.

Keep publication unarmed until dispositions, executable checks, dirty/drift, lease, repeated/interrupted-run proof and independent review pass. Then use only the normal named sync/upstream push and existing fast-forward-main workflow. Do not create identities, alter protected settings, change memory boundaries, force-push, merge PRs or replace another installed skill.

Read this run's real receipts and final artifacts before reporting success. Report material BLOCKED or pending states explicitly. Release this run's lease only after update convergence and stop. Keep a converged no-change run quiet. Do not claim exact 06:00 firing when the job retains CLI jitter.
