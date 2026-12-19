<div align="center">

# 📐 Math Skill

### Borrow a mathematical idea. Rethink a model design.

<a href="README.md">中文</a> | <a href="README.en-US.md">English</a>

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![npm version](https://img.shields.io/npm/v/math-skill.svg)](https://www.npmjs.com/package/math-skill)
[![npm downloads](https://img.shields.io/npm/dt/math-skill.svg)](https://www.npmjs.com/package/math-skill)

🎉 **[v4.0.0 is here!](#what-changed-in-v400)** Thanks for helping Math Skill reach **10,000 downloads** on npm!

</div>

Borrow ideas from mathematics, proofs and counterexamples to rethink what an AI model represents, how it communicates and when it decides. Includes Chinese and English references and a dedicated cryptographic proof review module.

## 🚀 Quick start

Use Node.js 18 or newer. For a new Codex installation, run

```sh
npx -y math-skill@4 install --codex
```

For Claude Code or DeepSeek Harness, replace `--codex` with `--claude` or `--dsh`. For existing installations, see [Install and upgrade](#install-and-upgrade).

## 💡 From a mathematical idea to a design

> Sometimes strengthening the induction hypothesis makes the induction step easier. Could we borrow that idea to compress the history of a long-context model?

Imagine a reminder that starts off. “Turn it on” and “toggle it” both leave it on. Prepend “turn it on” to each history and their outcomes diverge.

**Try storing how a passage changes a state.** Predict the outcome for each possible starting state and represent the passage as a function. Adjacent blocks combine by composition, $F_{AB}=F_B\circ F_A$. Supply the real starting state at the end. The two-state example is exact. How many possible starting contexts could a few learned query slots cover in open-ended dialogue?

This helps when blocks must be compressed independently and later combined. For sequential updates to a known switch, its current state is enough.

## Try asking

- “Several orientations fit the same object. A tiny perturbation flips the model's choice. How could we change the representation?”
- “What does the auxiliary variable buy us in this proof? Could it change which parts of the network exchange information?”
- “These designs look alike. Can you work through a tiny input that tells them apart?”

Early ideas can stay intuitive. Distinguish analogies, proven claims and empirical hypotheses. Use small mathematical checks when helpful. Project implementation, training and experiment orchestration stay with the host agent under your instructions. Chinese, English and mixed prompts are supported.

## Install and upgrade

Use `--all` to select every supported platform. For existing copies, preview the update first and select the clients to update.

```sh
npx -y math-skill@4 install --all
npx -y math-skill@4 update --all --dry-run
npx -y math-skill@4 update --all
npx -y math-skill@4 doctor --all
```

| Client | Flag | New installation | Explicit invocation |
|---|---|---|---|
| [Codex](https://learn.chatgpt.com/docs/build-skills) | `--codex` | `~/.agents/skills/math-research-activator/` | `$math-research-activator` |
| [Claude Code](https://code.claude.com/docs/en/skills) | `--claude` | `~/.claude/skills/math-research-activator/` | `/math-research-activator` |
| DeepSeek Harness | `--dsh` | `~/.dsh/skills/math-research-activator/`, respects `DSH_HOME` | `/math-research-activator` |

Reopen your session and describe your research question. Discovery depends on the client and version. For Cursor or another compatible client, copy the entire [math-research-activator](skills/math-research-activator/) directory. Use one installation method per destination. The old `/ask` shortcut requires separate client configuration.

### Upgrading from 3.x

- Managed Codex copies under `~/.codex/skills/` upgrade in place. Check paths with `doctor --all`. If the client misses an old location, check its configuration and your backups before adding another copy.
- `install` adds or refreshes copies. `update` only refreshes managed copies and skips absent targets. Use individual flags to select clients.
- 3.x recorded no file digests. Before upgrading or uninstalling an intact managed 3.x installation, the CLI backs up its entire directory under `~/.math-skill/backups/`. Merge custom edits from that backup manually.
- Manual copies, modified v4 files, damaged installations, links and duplicates are preserved and reported with exit code 2. Other selected platforms can still proceed. All write operations support `--dry-run`. To remove an installation, use `uninstall` with a platform flag.
- The standalone entry is [skills/math-research-activator/SKILL.md](skills/math-research-activator/SKILL.md). Update integrations that read the old repository root entry or card paths directly.

## What changed in v4.0.0

Start from a research problem or mathematical principle. A proof technique, a change of perspective or a counterexample can all inspire a design. For open-ended design, compare an alternative with the obvious baseline on the same input. [Six mathematical starting points](skills/math-research-activator/references/principles.en.md) explore extra state for recursion, impossible outputs, cycle residuals, constraint prices, symmetry and changes in operation order. Simple questions can be answered directly.

The default entry directs English requests to matching English references. There is no need to load both entries.

- **Worked examples** cover [sampling and translation](skills/math-research-activator/references/worked-examples/sampling-shift.en.md), [low-rank compression and outputs](skills/math-research-activator/references/worked-examples/query-aware-compression.en.md) and [equivariance](skills/math-research-activator/references/worked-examples/equivariance-check.en.md).
- **Cryptography collaboration** retains [four specialist notes and three book digests](skills/math-research-activator/knowledge-base/cryptography/index.en.md) for definitions, constructions, protocols and [reduction reviews](skills/math-research-activator/references/worked-examples/security-reduction.en.md). Pure cryptography has its own path. Mixed tasks distinguish formal guarantees from model behavior.

## Evaluation

`npm run validate` checks bilingual structure, relative paths, 76 static expectations and the package inventory. `npm test` runs tool regressions and the worked mathematical checks. [Behavioral evaluation](tests/eval/README.en.md) skips without a trusted runtime adapter. [14 research and boundary cases](tests/ideas/README.md) support blinded comparison of the unassisted model, 3.3.7 and 4.x. Static checks do not measure answer quality.

Contributions of counterexamples, failed transfers and reproducible small problems are welcome. Licensed under [MIT](LICENSE).

## Star History

<a href="https://www.star-history.com/?repos=the-thinker0%2Fmath-skill&type=date&legend=top-left">
 <picture>
   <source media="(prefers-color-scheme: dark)" srcset="https://api.star-history.com/chart?repos=the-thinker0/math-skill&type=date&theme=dark&legend=top-left" />
   <source media="(prefers-color-scheme: light)" srcset="https://api.star-history.com/chart?repos=the-thinker0/math-skill&type=date&legend=top-left" />
   <img alt="Star History Chart" src="https://api.star-history.com/chart?repos=the-thinker0/math-skill&type=date&legend=top-left" />
 </picture>
</a>
