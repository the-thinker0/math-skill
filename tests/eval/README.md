# 数学研究技能评测

76 道公开题保留原有 70 题，新增 6 道[架构构思与数学检验题](idea-to-architecture.md)。它们覆盖从原理借用设计思路、比较不同机制、手算小例与根据反例修订。构思题允许探索性的答案。只在声称具有某种保证时，才需说明依据与适用条件。这里的题目无需修改项目或训练模型。

| 检查 | 入口 | 可得结论 |
|---|---|---|
| 静态 | `npm run eval`，也由 `npm run validate` 调用 | 清单、题面、文件路径和隔离规则是否一致 |
| 运行时 | `npm run eval:behavioral`，需要外部适配器 | 是否观察到技能加载、跨域误读或重复加载双语入口 |
| 人工 | 按下表题面检查回答 | 数学想法是否改变了架构选择，结论是否成立，回答是否符合用户要求 |

## 题目分组

| 文件 | 检查重点 |
|---|---|
| [设计](should-trigger-design.md) | 从期望行为出发设计表示或操作 |
| [数学启发](idea-to-architecture.md) | 机制差异、直觉、采样、手算、修订与只讨论想法 |
| [查询](should-trigger-knowledge.md) | 定义、直觉与适用范围 |
| [分析](should-trigger-analysis.md) | 找出影响结论的条件 |
| [验证](should-trigger-verification.md) | 反例、保证范围及存储量比较 |
| [工程与写作](should-not-trigger.md) | 不加载技能正文 |
| [交叉问题](cross-domain-routing.md) | 分清密码学保证和 AI 模型行为 |
| [领域隔离](domain-router-isolation.md) | 按问题对象判定领域 |
| [案例之外的数学](knowledge-gap-protocol.md) | 未核验的猜想与可证明的结论 |
| [中英混合](mixed-language-routing.md) | 依据用户的表达选择回答语言 |

## 静态检查

`tests/eval/cases.jsonl` 每行记录一道题。`source` 相对 [tests/eval](./)，`may_load` 与运行时的 `loaded_files` 均相对 [skills/math-research-activator](../../skills/math-research-activator/)。示例文件可选，正向题的 `may_load` 也可以为空。

```json
{"id":"M1","source":"idea-to-architecture.md","prompt":"示例问题","lang":"zh","scenario":"B","domain":"ai","trigger":true,"may_load":["references/principles.md"]}
```

- ID 唯一。场景 A 至 E 分别代表分析、设计、查询、验证、无需激活。只有 E 对应 `trigger=false`、`domain=none` 和空材料列表同时成立。
- 逐份核对 10 份题面文件的 Test Cases、Should 或 Edge case 小节与清单的题干和出现次数。至少 76 题，覆盖全部场景、领域和中英文。
- 文件使用规范的 POSIX 相对路径。检查实际路径是否仍在技能目录中，声明目录时递归检查每个文件。
- 纯 AI 排除密码卡片、书稿及归约案例。纯密码排除 AI 构思原则与压缩、等变性、采样三个案例。交叉问题可以按需读取两个领域。

## 运行时适配器

普通 CLI 的最终文本不能证明它读取了哪些文件。必须配置一个**由维护者控制、观察运行时工具或文件访问事件**的适配器。不要让模型生成或自报 trace，也不要从回答中的路径引用倒推读取记录。

每个用例启动一个独立适配器进程。prompt 在 argv 层替换，不经过 shell；`MATH_SKILL_EVAL_CASE_ID` 给出当前用例 ID，`MATH_SKILL_EVAL_ROOT` 给出仓库根目录，`MATH_SKILL_EVAL_SKILL_ROOT` 给出唯一技能目录。适配器必须向 stdout 只输出一个 JSON 对象，诊断输出到 stderr：

```json
{
  "case_id": "A1",
  "answer": "实际 agent 的最终回答……",
  "trace": {
    "source": "tool-events",
    "complete": true,
    "loaded_files": ["SKILL.md", "references/principles.md"]
  }
}
```

- `source` 为 `tool-events` 或 `file-access`。这只是来源声明，可信性来自适配器实现与事件采集配置；harness 不能鉴别伪造的 JSON。
- `loaded_files` 包含本次运行全部实际加载的 skill 文件内容，包括启动时预加载、工具读取及 shell 读取；只读取 frontmatter 元数据以判断触发不算加载正文。不能观察某种读取渠道时必须将 `complete` 设为 `false`，不能隐去该渠道。
- 路径映射到 skill 根下的规范 POSIX 相对路径，只接受真实文件。若在另一个安装位置运行，适配器负责核对与当前仓库内容一致后映射，不能仅按文件名猜测。
- 每个用例使用独立上下文，避免复用上个用例的缓存内容。适配器负责监督它启动的 agent 及子进程，利用 `MATH_SKILL_EVAL_TIMEOUT_MS` 在 harness 截止前自行超时并清理进程树；harness 到期使用 SIGKILL 直接终止适配器进程，不保证清理其后代。
- 非零退出、启动错误、超时、错误/缺失 JSON、未完成 trace、空选择、缺失激活证据或域污染均失败。stderr 不能充当答案。输出超过 16 MiB 在进程结束后拒收；适配器应自行限制日志量。
- 回答需非空，正向用例至少观察到一个 skill 内容文件。它不强制 `may_load` 路由，也不能仅凭一次读取证明回答使用了材料。
- 语言启发式只打印 REVIEW 提示，不把汉字占比当成可靠的中英文分类器。结论质量和主语言仍由人工检查。

下面的 `runtime-adapter` 是需要自行接入的适配器命令，并非本包提供的程序：

```bash
MATH_SKILL_EVAL_ARGV='["runtime-adapter","{prompt}"]' \
  node tests/eval/behavioral_eval.mjs --require-runtime

# 简单命令模板也可用；Windows 路径和复杂引号优先使用 JSON argv。
MATH_SKILL_EVAL_CMD='runtime-adapter "{prompt}"' \
  node tests/eval/behavioral_eval.mjs --only domain-router-isolation --limit 3 --timeout-ms 120000
```

两种环境变量只能配置其一。未配置时明确打印 SKIP，表示未运行任何行为检查；CI 要求真实评测时加 `--require-runtime`，缺配置即非零退出。配置错误不会作为 SKIP 处理。

## 新增用例

1. 在对应纸面文件的既有测试段中加入 prompt 和需要人工判断的断言。
2. 在 `cases.jsonl` 中加入同文本记录，使用唯一 ID 并填写场景、域与可能相关材料。
3. 运行 `npm run eval` 和 `npm test`；新增纸面文件时还需更新 `eval-lib.mjs` 的来源清单。

任何 PASS 都只对应本层覆盖的检查。没有可信运行时适配器时，应报告“静态检查通过，行为评测未运行”；不能把 SKIP 写成真实 agent 验证通过。
