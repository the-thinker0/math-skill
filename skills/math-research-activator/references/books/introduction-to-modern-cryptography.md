# 现代密码学导论 / Introduction to Modern Cryptography

Jonathan Katz 与 Yehuda Lindell，*Introduction to Modern Cryptography*，第 2 版，CRC Press，2015，ISBN 978-1-4665-7026-9。本索引保留第 2 版版本范围；[作者页面](https://www.cs.umd.edu/~jkatz/imc2.html) 另有第 3 版入口，不混用章号。[第 2 版目录](https://www.cs.umd.edu/~jkatz/imc/toc-preface.pdf)已于 2026-09-07 核验。

## 什么时候读

用于把自然语言安全目标转成游戏，并检查原语组合、假设和归约的条件。先读 [攻击游戏](../../knowledge-base/cryptography/attack-game-framework.md) 与 [加密层级](../../knowledge-base/cryptography/cca-cpa-ae-hierarchy.md)；书稿只补具体构造或原文深度。

## 已核验的查找入口

| 问题 | 第 2 版位置 |
|---|---|
| 安全定义、假设与证明的方法 | §1.4 |
| 完美保密与 OTP | 第 2 章 |
| 计算安全与归约 | §3.1–3.3 |
| 多次加密、CPA 与 PRF 构造 | §3.4–3.5 |
| 模式与 CCA / padding oracle | §3.6–3.7 |
| MAC 定义、域扩展与 CBC-MAC | §4.2–4.4 |
| AE 与通用组合 | §4.5 |
| 哈希、HMAC 与 ROM | §5.1–5.5 |
| 对称原语的理论构造 | 第 7 章 |

## 审查时最易混淆的边界

- 完美保密是信息论定义；计算安全有敌手资源与安全参数。不能只按密钥空间大判安全。
- CPA、CCA 与密文完整性是不同实验；特别是公钥加密的任何人都能生成有效密文，不能直接照搬共享密钥 AE 完整性定义。
- 基础 CBC-MAC 的消息长度条件不可忽略；变长消息应使用有证明的域扩展，不任意拼接。
- 碰撞抗性、原像抗性、PRF 与随机预言机不是同一种属性。ROM 证明在理想模型内成立，具体哈希实例化不自动继承该定理。
- 固定长度确定性公钥加密会泄露消息相等/可比对信息；其它受限确定性设置必须另写消息分布和安全目标。

## 从审查到修正

写出 oracle、挑战限制、新鲜性、胜利事件和优势 convention，再逐步构造模拟。对每一步分别判断：分布完全相同、计算不可区分，还是以坏事件概率界定差异。用具体运行时间、查询数、标签/块长度代入最终界；无依据时不添加生日项或查询数倍损失。

[PRF→MAC 案例](../worked-examples/security-reduction.md)给出完整的最小归约。AI 鲁棒性证书通常仍是 AI 数学问题；只有新任务确实使用密码学原语/形式安全实验时，才按交叉域解释迁移。

## 实现与回查

书中的历史算法仅作教学参考。部署前另行核对当前官方规范与实际版本。精确常数、定理号与新版内容需查阅原文。
