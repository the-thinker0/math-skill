# From estimation error to an architectural choice

A researcher wants extremes to appear more often when estimating a population mean with limited samples. Assign each distinct ID a fixed independent $U_i\sim U(0,1)$, keep the two smallest $U_i/w_i$, and take their ordinary mean. Compare uniform weights with $w_i=1+|x_i|$. Can the origin of the measurements shift?

## Move the origin

Two of three IDs have the same value. The third differs by one. Let $p$ be the probability of omitting the singleton. The absolute error is $1/3$ if omitted and $1/6$ otherwise. Mean squared error over the sampling randomness is $p/9+(1-p)/36$.

| Values | Uniform MSE | Weighted MSE | Weighted $p$ |
|---|---:|---:|---|
| $(0,0,1)$ | $8/144$ | $5/144$ | $\int_0^1(u/2)^2\,du=1/12$ |
| $(-1,-1,0)$ | $8/144$ | $12/144$ | $\int_0^1\min(2u,1)^2\,du=2/3$ |

Condition on the singleton's $U_i=u$. Both other priorities must be smaller to omit it. Independence gives the integrands above. Uniform sampling always gives $p=1/3$. Moving the origin reverses the ranking.

## Turn the observation into a learnable degree of freedom

If the origin is arbitrary, require the readout to translate with the inputs for fixed random draws. Keep uniform sampling and learn a residual from the sample $S$

$$f_\theta(S)=\bar x_S+g_\theta(\{x_i-\bar x_S\}_{i\in S}).$$

Make $g$ permutation invariant and zero on all-zero inputs. Adding $c$ preserves the selected IDs and centered inputs, shifting the output by exactly $c$. This guarantees translation equivariance alone. For two samples, the unordered centered input encodes only their absolute difference. It cannot tell which side has more unseen mass. Without informative distributional structure a learned correction may fail to beat zero correction.

If zero has physical meaning, absolute magnitude may still be useful. Hold IDs, randomness and budget fixed while comparing bias and MSE of the two sample means and the new readout on held-out distributions. This small check reproduces only the table.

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
