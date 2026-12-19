# Math skill evaluation

The 76 public prompts include the original 70 and six [new architecture prompts](idea-to-architecture.md). The new set covers mathematical inspiration, distinct mechanisms, a small calculation and a revision after a counterexample. An exploratory idea is welcome. Check assumptions when the answer claims a guarantee. No project changes or model training are needed.

| Check | Entry point | Evidence |
|---|---|---|
| Static | `npm run eval`, also called by `npm run validate` | Agreement between the manifest, prompt lists, paths and isolation rules |
| Runtime | `npm run eval:behavioral`, with an external adapter | Observed activation, domain isolation and duplicate bilingual entry loading |
| Human | Review the answers using the notes below | Whether the math changed a design choice, whether claims hold and whether the answer met the user’s request |

## Prompt sets

| File | Focus |
|---|---|
| [Design](should-trigger-design.md) | Representations and operations that meet the user's objective |
| [Mathematical inspiration](idea-to-architecture.md) | Distinct mechanisms, intuition, sampling, a hand calculation, revision and respecting a sketch-only request |
| [Concepts](should-trigger-knowledge.md) | Definitions, intuition and applicability |
| [Analysis](should-trigger-analysis.md) | Assumptions that affect a claim |
| [Verification](should-trigger-verification.md) | Counterexamples, guarantees and storage comparisons |
| [Engineering and writing](should-not-trigger.md) | No skill content loaded |
| [Cross-domain tasks](cross-domain-routing.md) | Distinguishing cryptographic guarantees from AI model behavior |
| [Domain isolation](domain-router-isolation.md) | Identify the subject of the question |
| [Beyond the examples](knowledge-gap-protocol.md) | Untested ideas and proven claims |
| [Mixed language](mixed-language-routing.md) | The user's preferred language |

## Static checks

Each line in `tests/eval/cases.jsonl` describes one prompt. Resolve `source` relative to [tests/eval](./). Resolve `may_load` and observed `loaded_files` relative to [skills/math-research-activator](../../skills/math-research-activator/). Resources in `may_load` are optional examples and the list can be empty even for positive cases.

```json
{"id":"M1","source":"idea-to-architecture.md","prompt":"Example request","lang":"en","scenario":"B","domain":"ai","trigger":true,"may_load":["references/principles.en.md"]}
```

- Each ID is unique. Scenarios A through E cover analysis, design, concept questions, verification and non-activation. Only scenario E has `trigger=false` and `domain=none`. It must have an empty resource list.
- Compare the text and occurrence count of every prompt under Test Cases, Should and Edge case sections in ten prompt files against the manifest. Require at least 76 cases across all scenarios, domains and both languages.
- Use canonical POSIX relative paths. The runner resolves real paths, checks containment under the skill and recursively inspects any declared directory.
- Pure AI tasks exclude cryptography cards, books and the security-reduction example. Pure cryptography excludes the AI principles and the examples on compression, equivariance and sampling. Cross-domain tasks can use either set as needed.

## Runtime adapter

Final CLI text cannot establish which files an agent read. Configure a **maintainer-controlled adapter observing runtime tool or file-access events**. Do not ask the model to generate/self-report a trace, and do not infer reads from path mentions in its answer.

Each case starts a separate adapter process. The prompt is substituted in argv without a shell. `MATH_SKILL_EVAL_CASE_ID` identifies the case, `MATH_SKILL_EVAL_ROOT` identifies the repository, and `MATH_SKILL_EVAL_SKILL_ROOT` points to the self-contained skill. The adapter writes exactly one JSON object to stdout and diagnostics to stderr:

```json
{
  "case_id": "A1",
  "answer": "The actual agent's final answer…",
  "trace": {
    "source": "tool-events",
    "complete": true,
    "loaded_files": ["SKILL.md", "references/principles.md"]
  }
}
```

- `source` is `tool-events` or `file-access`. This label is a declaration; trust comes from the adapter implementation and event collection. The harness cannot authenticate fabricated JSON.
- `loaded_files` includes every skill file whose content entered the run, including startup preloads, tool reads and shell reads. Reading only frontmatter metadata to decide activation does not count as loading the body. If any reading channel cannot be observed, set `complete` to `false`; do not omit that channel.
- Map paths to canonical POSIX paths under the skill root; only real files are accepted. When evaluating another installation, verify that it matches the current repository before mapping paths. Do not guess by basename.
- Use an independent context for each case, without content cached from earlier cases. The adapter must supervise its agent and descendants, using `MATH_SKILL_EVAL_TIMEOUT_MS` to time out and clean up its process tree before the harness deadline. At the deadline, the harness uses SIGKILL to terminate the adapter directly; descendant cleanup is not guaranteed.
- Startup errors, nonzero exit status, timeout, invalid/missing JSON, incomplete traces, empty selection, missing activation evidence and isolation violations fail. stderr cannot count as an answer. Output above 16 MiB is rejected after process completion; adapters should cap their own logs.
- Each answer must be nonempty. Positive cases require at least one observed skill content file. This does not mandate the `may_load` examples or prove that the answer used the resource.
- Language heuristics print REVIEW signals only. Han-character ratios are not reliable language classification; review the primary language and conclusion quality manually.

In these examples, `runtime-adapter` is an integration you must provide, not an executable supplied by this package:

```bash
MATH_SKILL_EVAL_ARGV='["runtime-adapter","{prompt}"]' \
  node tests/eval/behavioral_eval.mjs --require-runtime

# A simple template is also supported. Prefer JSON argv for Windows paths or complex quoting.
MATH_SKILL_EVAL_CMD='runtime-adapter "{prompt}"' \
  node tests/eval/behavioral_eval.mjs --only domain-router-isolation --limit 3 --timeout-ms 120000
```

Set only one command variable. With neither configured, the runner prints SKIP: no behavioral checks ran. Use `--require-runtime` when CI requires a real evaluation; missing configuration then fails. Invalid configuration is never treated as a skip.

## Adding cases

1. Add the prompt and human-review assertions to an existing test section in the relevant paper file.
2. Add matching text to `cases.jsonl`, with a unique ID, scenario, domain and potentially relevant resources.
3. Run `npm run eval` and `npm test`. A new paper file also requires updating the source list in `eval-lib.mjs`.

A PASS covers only its own tier. Without a trusted runtime adapter, report “static checks passed; behavioral evaluation not run.” A SKIP is not evidence of successful real-agent behavior.
