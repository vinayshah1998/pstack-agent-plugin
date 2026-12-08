### Opening a PR

Invoked at the end of every other playbook.

Work from an exclusive git worktree off trunk, and keep unrelated work out of it. Never reset, clean, or discard another actor's work. Rebase into small, landable commits; never rewrite published history without explicit authorization. Clean the diff before commit with `/deslop` when the host provides it, otherwise with the available code-review tools.

Title: `type(scope): subject`, naming a real symbol when one carries the change. Body: a one-minute briefing under 40 lines with these `##` headings in order, dropping empty ones: `## Why`, `## What changed`, `## Scope`, `## Tradeoffs` (only rejected alternatives a reviewer would otherwise ask about), `## Blast Radius`, `## Verification`.

Stack follow-ups by base branch. Open PRs ready, through the run's PR tool with `draft: false`. Without one, use `gh pr create` without `--draft`, or `origin pr create --status open` when Origin's CLI resolves the repository. Opening a PR does not start a babysit, and never grants merge or publication authority.
