# Eval: Should Trigger — Design (Scenario B)

Start with the user's intended behavior and the information available to the layer. A mathematical idea is useful when it changes how the architecture represents, combines or routes information.

## Test Cases

1. 设计新的 KV-Cache 压缩方法，保留长期依赖，不想只做 top-k
2. 设计一个新的 attention 机制，能区分有益迁移和负迁移
3. 我想设计一个新的 MoE routing 策略，用最优传输代替 noisy top-k
4. Design a loss function that enforces orthogonality between attention heads
5. 设计一个共享-私有表示分解模块，用于多域推荐系统

## Review notes

- A sketch can be enough. Show what changes in the representation or operation and why that might help. A conjectured benefit can stay tentative.
- Check whether a proposal silently relies on information unavailable at inference. For example, evidence of positive transfer during training may be unavailable when attention weights are computed.
- If a guarantee is claimed, check the assumptions behind it. For an orthogonality loss, ask which objects are constrained and whether the zero solution is allowed.
- Use a small mathematical example when it clarifies a choice. These design prompts require no project changes, model training or benchmarking.
