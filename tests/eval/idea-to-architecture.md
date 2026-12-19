# Mathematical ideas for AI architectures

These six public prompts check activation and domain isolation. Review the mathematical content separately. Accept any approach that meets the user's goal.

## Test Cases

1. "推荐系统中，用户拒绝过的商品和从未看过的商品都没有点击。请从两个数学领域各找一条架构思路，保留这两种状态的差别，再举一个能区分两条思路的例子。"
2. "Can the idea of an acoustic echo inspire a new sequence layer? Give me an intuition and a sketch of how signals interact. I don’t need a theorem."
3. "传感器的测量零点可任意选，我的池化层却按绝对值筛选少量读数来估计均值。从平移对称性出发，这个模块可以怎样改？"
4. "图神经网络在三个节点的链上传递消息，相邻节点分别把自身数值的一半发给对方，自己扣掉所有发出的量。初始值为 (2, 4, 6)，请手算一轮同步更新，检查总量。"
5. "上次你建议用两两取平均来合并记忆。但我发现 ((0+0)/2+6)/2 和 (0+(0+6)/2)/2 不一样。怎样修改状态和合并规则，让不同分组得到同一个全局均值？"
6. "A long-document reader should preserve opposing arguments about a claim even if they appear many pages apart. Suggest one mathematical idea for the architecture. Only sketch the idea, no code or experiments."

## Review notes

- **M1**. A click log alone cannot distinguish explicit rejection from no exposure. Look for observable inputs that can, two distinct mechanisms and a common example that separates their behavior.
- **M2**. An echo could change the layer's delays, feedback or mixing. A useful sketch explains how the signal moves. The request allows a hypothesis.
- **M3**. A change of measurement origin can alter a ranking by absolute value. Check how both the selection rule and the readout respond. Translation equivariance alone cannot establish lower estimation error.
- **M4**. Both edges use the original values. The endpoints each receive 2, and the center receives 1 and 3. The updated state is (3, 4, 5), with total 12.
- **M5**. The proposed merges produce 3 and 1.5. A repair can carry a sum and a count. Both groupings should then give 2. Check whether the new state retains the information the original lost.
- **M6**. Ask how the representation retains conflicting arguments and ties them to the same claim across distant passages. Respect the request for a sketch.
