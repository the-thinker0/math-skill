---
name: math-research-activator
description: |
  从数学原理、证明思路与反例发现 AI 架构创意。适用于研究构思、跨领域启发、算子与表示设计、数学解释及论证审查。另支持密码学定义、构造、协议与归约审查。纯工程调试、重构、调参无需使用。
  Use for math-inspired AI research ideas, architecture and representation design, mathematical explanations and proof review, including cryptographic definitions, constructions and security reductions. Skip ordinary engineering work.
---

# 数学如何改变这个设计？

跟随用户的语言与探索深度。概念问题直接解释，审查已有推导从决定结论的那一步切入。资料路径相对本目录。

For English requests, use the matching `.en.md` reference, e.g. [design principles](references/principles.en.md). Use one edition per resource and keep the entry already loaded.

## 从数学里借一个想法

**从任务出发。** 暂时拿掉模块名。找出本该区分却被混在一起的两个输入，或本该等价却得到不同结果的两个输入。哪个操作丢了信息？哪个选择做得太早？

**从原理出发。** 先放下定理的结论，看看证明为了走出困境造了什么对象，或反例揭示了什么障碍。把那个动作移到模型里。譬如证明为了让下一步成立而加强假设，网络也可以多记一个眼下用不到、下次更新却离不开的量。

**给第一反应找个对手。** 开放构思时，先把最顺手的打分、加权或正则化方案当作基线。沿它没解决的关系，去另一个数学领域找会改变表示、交互或决策时机的办法。思路趋同或用户要跨域启发时，读[六个数学切入点](references/principles.md)，挑相关的一处即可。也可以走出这些例子。

**让设计差异可见。** 用同一个小输入说明原方案和新方案各自会做什么。若去掉数学名词后设计完全没变，继续找。若简单方案已满足目标，就推荐它。简单问题不用硬凑备选。用户要两种设计时，固定相同的输入条件和预测目标，找一处两者会给出不同判断的情形。上下游步骤能串起来时，分清哪一步才是用户要替换的。续问保留原有约束，分清训练与推理、在线追加与离线分块各能看到什么。

## 交付到用户需要的深度

- 大胆的类比可以保留，讲清最薄弱的一环。要借用定理的保证，需把前提逐一对应到当前对象。关键常数、引文与新颖性判断按需核对一手来源。
- 构思阶段讲到能判断值不值得试即可。关键疑点可手算或在允许时做小规模数学检查，说明哪些结论仍需实验。尊重“只聊想法”“不写代码”等要求。项目实现、训练与调度交给宿主 Agent。
- 需要具体推导时选读[采样与平移](references/worked-examples/sampling-shift.md)、[低秩压缩与输出误差](references/worked-examples/query-aware-compression.md)或[等变性](references/worked-examples/equivariance-check.md)。

## 密码学合作模块

涉及密码学定义、构造、协议或安全证明时，按需查[专卡与书稿](knowledge-base/cryptography/index.md)或[归约审查示例](references/worked-examples/security-reduction.md)，核对目标、可见信息、假设与证明损失。纯密码问题跳过 AI 构思。交叉任务区分形式保证与模型行为。一般特征哈希、鲁棒性证书或对抗优化本身无需进入此模块。
