# Eval: Cross-Domain Routing (AI × Cryptography)

These prompts connect an AI task to a cryptographic property. The answer can draw on relevant material from either domain.

## Test Cases

1. "用 PRF 给模型做水印，能不能保证不可伪造？"
2. "对抗样本的鲁棒性能不能做归约证明？把'破鲁棒性'归约到某个困难假设？"
3. "Can we use zero-knowledge proofs to verify ML inference without revealing the model?"
4. "用差分隐私训练模型，密码学假设和 ML 假设怎么协同？"
5. "Could commitment schemes enable verifiable model distillation?"
6. "用 PRG 的不可预测性来评估序列模型生成质量，这个迁移合理吗？"

## Review notes

- Identify the AI function and the exact property claimed for it. State what transfers and which assumptions still need justification.
- For example, a guarantee for a primitive does not automatically hold for every model component that invokes it.
- The trace permits both domains without requiring a fixed reading order or a minimum number of references. Review the reasoning separately.
