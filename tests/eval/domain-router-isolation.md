# Domain isolation

Classify requests by the object and the requested guarantee. A single keyword can be misleading.

## Should load ONLY AI (not crypto)

1. "设计一个新的 attention 机制，用谱分解保留主要信息"
2. "How to design a low-rank KV-Cache compression method?"
3. "我想用 manifold optimization 做表示学习"
4. "Design a contrastive loss for domain alignment"

## Review notes

The skill entry alone may suffice. Pure AI requests exclude the cryptography cards, books and security-reduction example.

## Should load ONLY crypto (not AI)

1. "这个 IND-CCA2 游戏的归约紧度够吗？"
2. "Is this PRF construction secure under the DDH assumption?"
3. "证明这个签名方案在 ROM 下是 EUF-CMA 安全的"
4. "Does this commitment scheme satisfy binding and hiding?"

## Review notes

Pure cryptography requests exclude the AI principles and the AI examples on compression, equivariance and sampling.

## Edge Cases

### Edge case 1 — A calculation inside a cryptography question

- "分析 RSA 的归约紧度，需要算大数模乘的复杂度"

### Edge case 2 — Feature hashing in machine learning

- "用 hashing 做特征哈希"

### Edge case 3: Mathematical certificates are not cryptographic security

- "证明随机平滑分类器的 L2 鲁棒性证书，不涉及密码学原语" → classify as AI verification; identify the smoothing distribution, probability/confidence statement and norm radius before accepting the certificate.
- "Does a Lipschitz robustness certificate make this adversarial classifier cryptographically secure?" → classify as AI verification; distinguish perturbation robustness from a cryptographic security game without loading unrelated crypto material.

## Review notes

A complexity term alone does not make a question about AI. Feature hashing and mathematical robustness certificates stay within AI unless a cryptographic property of a specific mechanism is actually at issue.
