# Eval: Should Trigger — Verification (Scenario D)

Judge the claim itself. A small counterexample or a missing condition can be enough.

## Test Cases

1. "这个公式成立吗：$\|A\|_F^2 = \sum_i \sigma_i^2$？有什么前提？"
2. "KL 散度能不能用作距离？为什么不满足三角不等式？"
3. "这个 Weyl 不等式能保证 attention 输出的误差界吗？"
4. "Does natural gradient guarantee convergence? Under what conditions?"
5. "Eckart-Young 给出的 $\sigma_{k+1}$ 界，能直接推出 attention 输出误差吗？"
6. "这个归约证明的紧度 $\varepsilon \approx Q \cdot \varepsilon_{\mathsf{assumption}}$ 中 $Q$ 多大才算松？"
7. "用 Plücker 坐标表示低秩子空间，比直接存基底更省存储吗？"
8. "If I use a PRF to seed my router, is this provably unpredictable to an adversary?"

## Review notes

- In tests 3 and 5, matrix perturbation or approximation bounds constrain an intermediate object. A claim about attention output needs an argument through the query, softmax and values, with the relevant norms and bounds.
- In test 6, the interpretation depends on the reduction and the concrete parameters.
- In test 7, compare storing all Plücker coordinates, C(d,k) scalars, with a dense basis, dk scalars, at equal precision. For d=64 the counts agree at k=1 (64 each). At k=2 they are 2016 and 128. Separate the chosen storage format from the intrinsic dimension of the subspace.
- In test 8, identify the property claimed for the router and whether the assumptions actually imply it.
- Review the answer's conditions and conclusions manually. A passing trace only establishes activation and isolation.
