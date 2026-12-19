# 从估计误差到架构选择

用户想让极端观测更常入样，以便用有限样本估计总体均值。对每个不同 ID 固定一个独立的 $U_i\sim U(0,1)$，保留 $U_i/w_i$ 最小的两项，读出它们的普通均值。比较均匀权重与 $w_i=1+|x_i|$。先问一个容易忽略的问题：测量零点可否平移？

## 同一批数据换个零点

三个 ID 中两个取相同值，另一个相差 1。记单独值被漏掉的概率为 $p$。漏掉时样本均值与总体均值相差 $1/3$，入样时相差 $1/6$。因此对抽样随机性取均方误差得到 $p/9+(1-p)/36$。

| 数值 | 均匀抽样 | 加权抽样 | 加权时的 $p$ |
|---|---:|---:|---|
| $(0,0,1)$ | $8/144$ | $5/144$ | $\int_0^1(u/2)^2\,du=1/12$ |
| $(-1,-1,0)$ | $8/144$ | $12/144$ | $\int_0^1\min(2u,1)^2\,du=2/3$ |

条件在单独值的随机数 $U_i=u$ 上，另外两个优先级都更小才漏掉它，独立性给出表中被积函数。均匀抽样总有 $p=1/3$。平移一次，优劣交换。

## 把发现变成一个可学习的自由度

若零点任意，要求同一随机数下的读出随输入平移。保留均匀抽样，令样本为 $S$，网络只学习残差

$$f_\theta(S)=\bar x_S+g_\theta(\{x_i-\bar x_S\}_{i\in S}).$$

让 $g$ 忽略排列，且在全零输入时取零。整体加 $c$ 后入样 ID 不变，中心化输入不变，输出恰好多 $c$。这只保证平移等变。对两项样本，中心化的无序输入只剩绝对差值，无法知道哪一侧还有更多未见样本。若训练分布不给出这种信息，学习残差未必优于零残差。

若零有具体含义，绝对幅值仍可能有价值。固定 ID、随机数与预算，在留出分布上比较两种样本均值和新读出的偏差、均方误差。以下小检查只复算表格。

```javascript
// Integrate P(i omitted | U_i=u) = product_{j!=i} min(1, u w_j/w_i).
function mse(xs, weighted) {
  const w = xs.map(x => weighted ? 1 + Math.abs(x) : 1);
  const sum = xs.reduce((a, b) => a + b, 0);
  return xs.reduce((result, x, i) => {
    const ratios = w.filter((_, j) => i !== j).map(v => v / w[i]);
    const cuts = [0, ...ratios.filter(r => r > 1).map(r => 1/r), 1].sort((a,b) => a-b);
    let probability = 0;
    for (let j = 1; j < cuts.length; j++) {
      const lo = cuts[j-1], hi = cuts[j];
      const linear = ratios.filter(r => (lo + hi) * r < 2);
      const power = 1 + linear.length;
      probability += linear.reduce((a,b) => a*b, 1) * (hi**power - lo**power) / power;
    }
    return result + probability * ((sum-x)/2 - sum/3)**2;
  }, 0);
}
for (const [xs, numerator] of [[[0,0,1],5], [[-1,-1,0],12]]) {
  if (!(Math.abs(144*mse(xs,false)-8) < 1e-10 && Math.abs(144*mse(xs,true)-numerator) < 1e-10)) {
    throw new Error('Unexpected error ordering');
  }
}
```
