<div align="center">

# 📐 Math Skill

### 从数学里借一个想法，改变一处模型设计

<a href="README.md">中文</a> | <a href="README.en-US.md">English</a>

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![npm version](https://img.shields.io/npm/v/math-skill.svg)](https://www.npmjs.com/package/math-skill)
[![npm downloads](https://img.shields.io/npm/dt/math-skill.svg)](https://www.npmjs.com/package/math-skill)

🎉 **[v4.0.0 正式发布！](#v400-更新内容)** npm 下载量已达 **10,000 次**，谢谢大家的支持！

</div>

从问题、证明思路或反例出发，探索 AI 架构中可以改变的表示、交互和决策。中英文均可使用，保留独立的密码学证明审查模块。

## 🚀 快速安装

需要 Node.js 18 或以上版本。初次安装到 Codex 可直接运行

```sh
npx -y math-skill@4 install --codex
```

使用 Claude Code 或 DeepSeek Harness 时，将 `--codex` 换成 `--claude` 或 `--dsh`。已有安装请看[升级说明](#安装与升级)。

## 💡 从一个数学想法到模型设计

> 我喜欢数学归纳法里的一个招数。有时把命题加强，下一步反而更好证明。这个想法能不能用在长上下文模型里？

假设提醒原本关闭。两段历史分别是“打开提醒”和“切换提醒”。只记当前结果，两个摘要都是“开”。如果在两段历史前都加一句“先打开提醒”，结果就变成一开一关。

**可以试着让模型记住一段话如何改变状态。** 先在两种起始状态上分别预测结局，把每段历史表示成一个函数。两个相邻块的摘要自然可以合成 $F_{AB}=F_B\circ F_A$，直到最后才代入真实初态。二值例子可以精确计算。换成开放对话，有限的查询槽能覆盖多少种起始情境，就成了值得研究的问题。

这适合需要独立压缩再合并的文本块。如果只按顺序更新一个已知开关，记住当前状态就够了。

## 可以这样问

- “同一个物体有几个合理朝向，网络却偏要选一个，轻微扰动就翻转。怎么换一种表示？”
- “证明里为什么要造这个辅助变量？把它放进神经网络，会改变谁和谁交换信息？”
- “这两套方案看起来很像。能不能手算一个让它们表现不同的例子？”

构思阶段可以只谈直觉。数学类比、能证明的结论和实验假设各有边界。必要时使用小规模数学检验。项目代码、训练和实验调度由宿主 Agent 按你的要求处理。支持中英文与混合语言。

## 安装与升级

需要安装到所有支持的平台时使用 `--all`。已有安装可以先预览更新，再选择要升级的平台。

```sh
npx -y math-skill@4 install --all
npx -y math-skill@4 update --all --dry-run
npx -y math-skill@4 update --all
npx -y math-skill@4 doctor --all
```

| 客户端 | 开关 | 全新安装目录 | 显式调用 |
|---|---|---|---|
| [Codex](https://learn.chatgpt.com/docs/build-skills) | `--codex` | `~/.agents/skills/math-research-activator/` | `$math-research-activator` |
| [Claude Code](https://code.claude.com/docs/en/skills) | `--claude` | `~/.claude/skills/math-research-activator/` | `/math-research-activator` |
| DeepSeek Harness | `--dsh` | `~/.dsh/skills/math-research-activator/`，可设 `DSH_HOME` | `/math-research-activator` |

重新打开会话后可直接描述研究问题。触发方式受客户端和版本影响。Cursor 等支持 Agent Skills 的工具可手动复制整个 [math-research-activator](skills/math-research-activator/) 目录。不要同时手装和用 CLI 管理同一份技能。旧版的 `/ask` 需要客户端单独配置。

### 从 3.x 迁移

- 旧版 Codex 的 `~/.codex/skills/` 受管副本原地升级。先运行 `doctor --all` 看实际位置。若客户端未发现旧位置，请先核对客户端设置和备份，避免重复安装。
- `install` 可新装或刷新，`update` 只更新已托管副本。未安装的目标会跳过。无需安装所有平台，可单独指定开关。
- 3.x 没有记录文件摘要。更新或卸载完整的受管 3.x 副本前，安装器先备份整个旧目录到 `~/.math-skill/backups/`。自定义改动保留在备份中，需要手动合并。
- 4.x 检测到手工副本、文件变化、损坏、链接或重复入口会保留并提示，退出码为 2。处理多个平台时其余平台可继续。写操作均可加 `--dry-run`。卸载用 `uninstall` 加平台开关。
- v4 的独立入口位于 [skills/math-research-activator/SKILL.md](skills/math-research-activator/SKILL.md)。此前直接读取根目录入口或卡片路径的集成需要更新。

## v4.0.0 更新内容

默认从问题或数学原理出发，允许借用一个证明动作、一种看问题的方式，甚至一个失败的反例。开放构思时，把常见做法当作基线，用同一组输入检验其他数学视角能否带来新的设计选择。[六个数学切入点](skills/math-research-activator/references/principles.md)讨论怎样补足递推状态、改变不可能的输出要求、检查闭环、传递约束代价、处理对称性，以及从运算顺序中找出遗漏的信息。普通问题可以直接回答。

默认入口会为英文请求选择同名的 [英文参考](skills/math-research-activator/references/principles.en.md)。无需重复读取两份入口。

- **数学小例**可选读[采样与平移](skills/math-research-activator/references/worked-examples/sampling-shift.md)、[低秩与输出误差](skills/math-research-activator/references/worked-examples/query-aware-compression.md)、[等变性](skills/math-research-activator/references/worked-examples/equivariance-check.md)。
- **密码学合作模块**继续随包提供[四张专卡与三本书稿](skills/math-research-activator/knowledge-base/cryptography/index.md)，支持定义、构造、协议及[归约审查](skills/math-research-activator/references/worked-examples/security-reduction.md)。纯密码学问题独立处理，AI 交叉场景区分形式保证和模型行为。

## 如何检验效果

`npm run validate` 检查双语文件、相对路径、76 条静态预期和打包清单。`npm test` 运行工具回归及示例中的数学代码。[运行时评测](tests/eval/README.md)需要可信适配器，未配置时会跳过。[14 组研究与边界题](tests/ideas/README.md)用于匿名比较裸模型、3.3.7 和 4.x 的回答。静态检查不评判模型回答的质量。

欢迎提交有启发的反例、失败的迁移或可以复算的小问题。项目采用 [MIT 许可](LICENSE)。

## Star History

<a href="https://www.star-history.com/?repos=the-thinker0%2Fmath-skill&type=date&legend=top-left">
 <picture>
   <source media="(prefers-color-scheme: dark)" srcset="https://api.star-history.com/chart?repos=the-thinker0/math-skill&type=date&theme=dark&legend=top-left" />
   <source media="(prefers-color-scheme: light)" srcset="https://api.star-history.com/chart?repos=the-thinker0/math-skill&type=date&legend=top-left" />
   <img alt="Star History Chart" src="https://api.star-history.com/chart?repos=the-thinker0/math-skill&type=date&legend=top-left" />
 </picture>
</a>
