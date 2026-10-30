---
name: maintain-formal-verification-skill
description: "Bring a project's formal verification back in line with the code after it changes. Read commits touching verified code, update the model, harness or properties, rerun, and distinguish verification drift from real bugs. Use for /maintain-formal-verification-skill, 'is the model still true to the code', or merges and refactors that skipped verification."
---

# Maintain a formal verification skill

A formal check proves a property of what it describes. When the code changes and the verification does not, the check can keep passing while it describes code that no longer exists. That pass is the dangerous case, because it looks like a proof. This skill is the upkeep loop for a verify skill that `create-formal-verification-skill` generated, or for any project-local skill that runs a model checker, prover, or code-level verifier against named code. The project-local skill handles a change that an agent makes while it uses that skill. This skill handles the changes that skipped it: merges, edits made without the skill, and drift that builds up across many commits.

## Kiro execution

Discover project skills under `.kiro/skills/` or the active host's supported skill directory. Use explicit repository commands, paths, coverage and sync commits. Preserve model/effort routing and existing permissions. Report unavailable tools as blocked. Keep scratch mutations isolated or restore only their exact bytes, preserving unrelated edits. A check that did not run is not a pass.

## Outcomes

Give each check one outcome, and say which:

- **in sync**: no change since the last sync alters what the check describes, and the check passes.
- **updated**: the code changed, the verification now describes the new code, and the check passes.
- **bug**: the verification describes the current code, and the code breaks the property. This is a finding about the code. It is not drift.
- **blocked**: the check could not be brought back in line or could not run. Say exactly why.

A check can be both updated and bug: the update makes the verification describe the code again, and then the property fails on it.

## Edit scope

Edit only the verification: models, harnesses, property files, and the verify skill itself. Never edit product code during a run, unless the user asks you to. When a property fails on the current code, do not weaken the property or the model to make it pass. Report the failure.

## Pass

1. **Find the checks.** A verify skill has no fixed name, so find it by what it does: a project skill that runs a model checker, a prover, or another verifier against named code. Read each one you find, or the one the user named. For each check, collect the property, covered code, bounds and assumptions, command, and last sync commit. If no verify skill exists, stop and point at `create-formal-verification-skill`. If it records no sync commit, use the last commit changing the verification files and disclose that choice.

2. **Run it as it is.** Run each check once before you change anything, and record the result. A pass here does not tell you that the code is correct. It tells you that the old description still holds. A failure here can be drift or a bug. Do not decide which until step 5.

3. **Read every change to covered code.** Diff the covered files from the sync commit to the current commit, and read each commit message. Also look for code that moved: a covered function that is renamed, split, or moved is still covered code. Look for new writers to guarded state. Classify each change:
   - **No effect.** It does not alter what verification describes. Check the model or harness, not only the commit message.
   - **The verification no longer describes the code.** Atomic steps split, branches change, checks move, new paths reach guarded state, or value ranges change. Update the model or harness.
   - **The promise changed on purpose.** Cite the comment, tests, changelog or commit that establishes the intended change. Update the property.
   - **The promise may be broken.** No evidence establishes an intended contract change. Treat a related failure as a bug candidate.

4. **Update from the code, not from the result.** Make changed verification point to current code and preserve real atomicity. Write the update before rerunning rather than shaping it to pass. Change a property only for an intentional promise change. Record old wording, new wording and evidence. Preserve valid bounds and disclose any necessary reduction.

5. **Rerun and judge each result.**
   - **Pass:** break the new code in the way the property guards against and confirm that the check catches it. Then restore the scratch change exactly.
   - **Fail:** replay the counterexample against real code. If a step cannot happen, correct the verification and explain the error. If every step can happen, report a bug with the introducing commit, the steps in code terms and the harm. Include cheap real-code reproduction evidence when available; do not commit a product fix under this verification-only scope.

6. **Update the verify skill.** Update covered code, commands, bounds, assumptions and sync commit. Move the sync commit only for a check brought into alignment and rerun. Do not move it for a blocked check. Follow the skill once as the next agent would to prove the instructions run.

## Report

Report each outcome, examined commits, verification changes and reason, rerun and mutation-sensitive proof, bugs with counterexamples and introducing commits, and uncovered code. Distinguish verification drift from code defects explicitly. A prior pass on a stale description is not proof of current behavior.

Put verification updates in their own change, separate from a product fix.
