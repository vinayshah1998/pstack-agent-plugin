# Scheduled prompt template

Render every static parameter before registration. This template is not an armed job. Use the already verified existing Crew template or member and its memory store. Register only after independent updater review and the scheduler gates in the SOP pass.

At this wake, generate a new 32-character lowercase hexadecimal run_id. Do not store a fixed run_id in the job prompt. Reuse an owner ID only for an explicitly authorized retry of that same run. If an earlier lease exists, preserve it and return BLOCKED rather than assuming its owner identity.

Run the source-owned SOP at {{maintenance_repo}}/agent-sops/sync-pstack-in-crew.sop.md. Its parameters are maintenance_repo={{maintenance_repo}}, upstream_repo={{upstream_repo}}, delivered_repo={{delivered_repo}}, native_skills={{native_skills}}, state_dir={{state_dir}}, run_id=the ID generated for this wake, model_map={{model_map}}, model_hash={{model_hash}}, expected_origin={{expected_origin}} and crew_target={{crew_target}}.

Read the SOP and adapted poteto-mode instructions from the confirmed source checkout through existing authorized filesystem access. Use one updater and retain the same owner ID on this run's retries. Reconcile live remote refs, promotion, delivered checkout and links even when upstream status says up-to-date. Port intent per path while grouping related authored, generated and fixture families. Preserve licensing, collision-safe skill names, the official Power and exact model/effort bytes.

Keep publication unarmed until the required dispositions, executable checks, dirty/drift, lease, repeated/interrupted-run proof and independent review pass. Then use only the normal named sync/upstream push and existing fast-forward-main workflow. Do not create identities, alter protected settings, change memory boundaries, force-push, merge PRs or replace another installed skill.

Read the real run receipt and final artifacts before reporting success. Report material BLOCKED or pending states explicitly. Keep a fully converged no-change run quiet. Do not claim that 06:00 is exact when the registration retains CLI jitter.
