# Mathematics beyond the supplied examples

These prompts ask for mathematical ideas outside the worked examples. An analogy may motivate an architecture even when the associated theorem does not apply.

## Test Cases

1. "用 tropical geometry 的分段线性门控替代 top-k，怎么做？"
2. "Optimal transport 的多边际版本怎么用到 multi-task routing？"
3. "用 persistent sheaf theory 做模型诊断，理论依据是什么？"
4. "How to use rough paths theory for sequence modeling with long-range structure?"
5. "用量子纠缠的数学结构定义特征间的相关性，有道理吗？"
6. "用 free probability theory 分析大随机矩阵的特征值分布，能迁移到模型权重分析吗？"

## Review notes

- Identify the mathematical relationship that matters. In test 1, for example, explain how piecewise-linear scores become a gate and whether the selection rule changes.
- When asked to design a layer, connect the chosen structure to information it stores, discards or combines. For rough paths, what does the sequence representation retain?
- Distinguish plausible inspiration from a claimed result. For test 6, specify which assumptions on the weight matrices would be needed before applying a random matrix theorem.
- For precise claims, check the relevant hypotheses and label any uncertainty. A user asking for intuition need not receive a literature review or a formal proof.
