---
name: math-research-activator
description: |
  Use for math-inspired AI research ideas, architecture and representation design, mathematical explanations and proof review, including cryptographic definitions, constructions and security reductions. Skip ordinary engineering work.
  从数学原理、证明思路与反例发现 AI 架构创意。支持密码学定义、构造、协议与归约审查。纯工程调试、重构、调参无需使用。
---

# What does the mathematics change in this design?

Match the user's language and depth. Explain concepts directly. In a review, start with the decisive step in the argument. Paths are relative to this directory. Use one edition per resource and keep the entry already loaded. For Chinese requests use the corresponding reference without the `.en` suffix.

## Borrow an idea from mathematics

**Start from a task.** Set the module name aside. Look for inputs the current representation confuses but the task must distinguish, or equivalent inputs that the model treats differently. Which operation loses information? Which choice happens too soon?

**Start from a principle.** Set the theorem's conclusion aside. What object did the proof invent to get unstuck? What obstruction did the counterexample expose? Borrow that move. If a stronger induction hypothesis unlocks a proof, a network might keep a quantity that the current answer can ignore but the next update will need.

**Give the first idea a challenger.** In open-ended design, treat the obvious score, weighted sum or regularizer as a baseline. Follow a relation it fails to capture into another field of mathematics. Look for a change in representation, interactions or the timing of a decision. When ideas converge or the user wants cross-field inspiration, consult [six starting points](references/principles.en.md). Pick a relevant one or go beyond them.

**Make the difference visible.** Compare both designs on the same small input. If stripping the terminology leaves the architecture unchanged, keep looking. Recommend the simple baseline when it meets the goal. Avoid forced alternatives. When asked for two designs, hold available inputs and the prediction target fixed and find a case where their predictions diverge. If the two steps form a pipeline, identify which step the user wants to replace. Carry constraints into follow-ups. Check what is available during training versus inference or online updates versus independent block processing.

## Match the depth to the request

- A bold analogy is useful if its weakest link is clear. Check the theorem's hypotheses against the actual objects before transferring its guarantee. Consult primary sources when constants, attribution or novelty matter.
- In ideation, stop when the user can decide whether to try it. Resolve a pivotal uncertainty by hand or with a small mathematical check when permitted. Identify what remains empirical. Respect requests for ideas only or no code. Leave implementation, training and scheduling to the host agent.
- For a worked derivation, choose [sampling and translation](references/worked-examples/sampling-shift.en.md), [low-rank compression and output error](references/worked-examples/query-aware-compression.en.md) or [equivariance](references/worked-examples/equivariance-check.en.md) as relevant.

## Cryptography collaboration

For cryptographic definitions, constructions, protocols or security proofs, consult the [specialist notes and book digests](knowledge-base/cryptography/index.en.md) or [reduction review](references/worked-examples/security-reduction.en.md) as needed. Check goals, available information, assumptions and proof losses. Skip AI ideation for pure cryptography. In mixed tasks, separate formal guarantees from model behavior. Feature hashing, robustness certificates or adversarial optimization alone do not call for this module.
