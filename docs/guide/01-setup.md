# Set up pstack

In this page you install the plugin, choose a reasoning budget, pick which models pstack uses, and run your first task. Setup is one command plus a short conversation.

## Install the plugin

In Kiro IDE, open Powers, choose Add Custom Power, and select this repository or its local root. Use the supported CLI Powers interface to inspect the installation. Supported installation can replace an existing same-name Power, so preserve an existing install until the operator approves the exact reversible replacement. The Kiro integration guide describes optional profile installation and validation.

Official upstream also carries a generated Claude Code adapter. That adapter's client names and hosted behavior are not automatically supplied by this Kiro fork. Other Agent Plugins clients must use their own supported installation and verified adapters.

## Pick your budget and models

Run:

```text
/setup-pstack
```

[`setup-pstack`](../../skills/setup-pstack/SKILL.md) asks for a reasoning budget, detects Kiro models available to the current account, maps pstack roles to validated model or agent identifiers, and writes `.kiro/steering/pstack-models.md`. The budget maps to Kiro's independent reasoning-effort control, so it does not change model identifiers. Other Agent Plugins clients use their supported model discovery and configuration mechanism.

The default reasoning effort is `xhigh`, the same as the `large` budget. No role runs above `xhigh`. `medium` lowers the effort one level and `small` lowers it two, and both spend fewer tokens. poteto-mode then raises or lowers each subagent's level for the job, and an explicit override you approved in the map stays as written.

You only override what you care about. A role with no line in the rule keeps the skill's default. To restore a default, delete that role's line. A rerun of `/setup-pstack` keeps any role whose model differs from the default. When a default changes, a role map written before the change still pins the old default until you run `/setup-pstack` again. That run replaces the old values it recognizes, such as an `unlimited` budget or `max` effort, tells you which, and keeps your other choices. To drop a pin it does not recognize, delete that role's line or the file first.

You might be wondering what happens if you use Auto. Set a role to `inherit-parent` or `auto` and pstack omits the subagent `model` field, so the subagent inherits your parent chat model. Both values mean the same thing, and neither is a model slug. For a panel role the value is a list, and one subagent runs per entry, so the list length sets the panel size. Setup also configures `swarm workers`, the default model for every `/swarm` worker unless a race names a model for each arm.

## Accept the verification offers, or don't

At the end of setup, `/setup-pstack` looks for a way to prove app behavior in your project, either a `verify-*` skill or an existing harness. If it finds neither, it offers once to generate one with [`/create-verification-skill`](../../skills/create-verification-skill/SKILL.md).

Say yes and it writes `.kiro/skills/verify-<app>/`, a project-local skill that teaches agents to drive your app the way a user does. It proves the skill works once before handing it over. Say no and setup moves on. You can run `create-verification-skill` yourself any time. [Verify and ship](./06-verify-and-ship.md#create-a-project-verification-skill) covers it in depth.

If you're new to pstack, say yes. An agent that can check its own work keeps going until the check passes. An agent that can't hands every result back to you to check by hand. Of everything in this guide, the verification skill pays off the most.

After this, setup can offer `create-formal-verification-skill` once when the project has a costly race, invariant, state machine or parser case that ordinary tests rarely reach. It records bounds and assumptions instead of claiming proof of the entire system. Generate the project-local `.kiro/skills/` workflow only after the user agrees; unavailable verifiers remain a blocked check or draft.

After setup, start a new chat. The role map and reasoning budget apply to new sessions.

## Keep the cost in check

pstack spends extra tokens on subagents and review panels. That's the price of the rigor. To spend fewer:

- Rerun `/setup-pstack` and pick a smaller reasoning budget or cheaper models. A strong model in the main chat with cheaper, faster models in the code roles is a good split.
- Set a role to `auto` or `inherit-parent` so it runs on the chat's own model.
- Shorten a panel list. Each entry runs one subagent.
- Save `/poteto-mode` for work that needs rigor. A small, obvious edit doesn't.

## Run your first task

Pick something real but small, and describe it the way you'd describe it to a colleague:

```text
/poteto-mode add a --json flag to this command. text output stays byte-identical. verify both.
```

Watch the todo list. Its first items are the matched playbook's steps copied in, the Feature playbook for this prompt.

From here you can type normal follow-ups. To keep `/poteto-mode` on for the whole Kiro session, install the optional `pstack-poteto` agent profile and start `kiro-cli chat --v3 --agent pstack-poteto`. The [Kiro integration guide](../../dev.kiro/README.md) has the installation steps. Without that profile, invoke `/poteto-mode` for each new task.

Next: [Route work through `/poteto-mode`](./02-poteto-mode.md).
