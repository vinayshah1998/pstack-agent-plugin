---
name: ketchup
description: "Catch the user up on what changed in this chat since their last message, in plain words and small visuals. List every item waiting on them with what they need to decide it from the reply alone. Use for /ketchup."
---

# Ketchup

Catch the user up on what changed in this chat since the last message they wrote before `/ketchup`, and help them understand each change, not only where it stands. Then lay out every call waiting on them so they can make it from your reply alone. Notifications and subagent results are not their messages. Assume the user remembers their last message and nothing after it.

Use [`/bro`](../bro/SKILL.md)'s voice, not its task. Write plain words and short sentences, like one person catching up another. Say what changed for the user, not how you did it. Say "the tests pass", not "CI is green". Leave out hashes, file paths, commands, build numbers, and test counts unless the user needs one to act. Call each PR, branch, or agent by a name the user would know. If a fact needs context to make sense, give the context or leave the fact out. The active user's required reply format and evidence requirements take precedence.

## Gather what changed

Keep this turn read-only. Make visuals only from what you already have. Do not change code, start an app or a job, or post anything to produce them. Collect your own work since that message, reports from subagents, and messages from anyone else in this chat. Use only supported in-scope history or supplied exports. Check the current state of each PR, test run, or agent this chat touched. Check each number against its source facts, and say so when you correct one. Unknown or unavailable state remains explicit.

An action item is a call or step only the user can take, such as a product choice, an approval, an irreversible action, or access you lack. Include any still waiting on the user, even one raised before their last message. Work you can still do yourself is not an action item. Never make up a call to fill the reply. A step the user did not ask for and the work does not need is not an action item, unless it is irreversible and waiting on the user. Give that one line and no visual.

One call can cover many items, such as each PR in a set awaiting merge. For each item, collect its link, what it changes for users, the evidence behind your pick, its risk, and your pick. Write "unknown" for a needed fact you do not know. Leave out a link you do not have.

## Write the reply

Spend words on the calls, not on the story. Keep what happened under 100 words, not counting pictures, and shorter when less happened. Leave out work that changed nothing for the user. Give each item about 30 words. The reply grows with the number of items. Never cut items or substitute a count or link to fit a word budget. The reply itself must contain enough to decide.

Open with one short sentence that names what waits on the user, or says nothing does. If nothing happened and nothing waits on the user, say so and stop.

Then show what happened, pictures first. Embed existing screenshots and videos where the active channel supports them, followed by a diagram that explains a change. Sum up in one short bullet per thing the user asked for. Say what came of it and whether it is done, still running, failed, or not checked. Name any bug found and fixed along the way. Each line must stay true when read alone. Never mark something done that still waits on the user. Leave out anything the action items already say. Give at most three additional short lines that change what the user knows or must do. Name in one line any work left that you can do yourself.

Then list the action items. Ask the call the user owns and give your pick. Include prerequisites and irreversible consequences. Name each PR, issue, or agent the call concerns.

A call about one item is one bullet. Give your pick, what it changes for users, its evidence, and its risk. When items share a call, state the call and your pick once. Give each item its own bullet, riskiest first, with its link, name, user impact, evidence, and risk. Name a different pick only where it differs. Describe waiting costs only when they exceed a delay, such as a deadline or lost data.

For a choice, give each option the work weighed, what it gets the user, what it costs, and the current state where there is one. These costs are the risk. Put them under an existing screenshot when it shows that option. Follow the active host's choice format without inventing a new approval or permission gate.

## Visuals

A visual is a picture, such as a screenshot, video, Mermaid diagram, supported chart, or authorized generated image. A Markdown table remains text, even with before and after columns.

Draw a picture only when it explains relationships better than sentences. Useful subjects include a system flow, a dependency chain, a before and after, or choices side by side. Do not draw a status list or disconnected boxes. Give each fact once.

Keep a diagram small enough to read at a glance. Use at most six boxes and eight words per box. Labels use plain words. A fact needing a sentence belongs in text.

Use only renderer or visualization capabilities actually available on Kiro or the active channel. Do not assume another client's `/visualize`, image generator, browser, or embedding behavior exists. Report the precise visual gap and keep the decision complete in text when one is unavailable. If a visible change has no screenshot, mark its line "No screenshot yet" and say what changed on screen. Never invent data or draw a screen that was not captured. Link only artifacts that exist. Creating a local visual from existing evidence does not authorize uploading, publishing, or widening its audience.
