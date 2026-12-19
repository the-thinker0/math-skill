# Six mathematical starting points

Find the step where the obvious design loses a relation the task needs. Sketch a structure from the task itself first, then challenge it with a question below. If it mirrors an example, change a key assumption and see whether the design survives. The answer need not name the mathematics.

## 1. What extra state would make the next step possible?

Borrow the move of strengthening an induction hypothesis. If two histories give the same answer but the same continuation separates them, the current output is insufficient as state. Seek a summary closed under update or concatenation.

Two weighted means are both zero with total weights 1 and 9. Append value 1 with weight 1. The results are $1/2$ and $1/10$. Keep $(S,Z)=(\sum w_iv_i,\sum w_i)$, add each component on merge, and read $S/Z$ when $Z>0$. If weights depend on a future query, the old statistics may no longer suffice. For a block that can follow different prefixes, another option is to store its action on an incoming state and compose in order. Check whether the representation grows under composition.

## 2. If the output cannot exist, what could replace it?

Look for a global obstruction. Imagine choosing a continuous unit direction for every unoriented planar axis. Represent directions by unit complex numbers. Forgetting the sign corresponds to squaring. A global continuous choice would require $2\deg(s)=1$, impossible for integer winding numbers.

Predict the projector $uu^\top$ if sign can be discarded, or retain both orientations until more evidence arrives if the branches matter. A local range of angles need not exhibit the global obstruction. [Degree and circle maps, §2.2](https://pi.math.cornell.edu/~hatcher/AT/ATch2.pdf)

## 3. Do local predictions agree around a loop?

If an edge offset comes from node potentials $d_{ij}=h_j-h_i$, its sum around any cycle must vanish. Predictions $1,1,-1$ can each look plausible yet sum to 1.

Send the residual into a second message-passing round so neighbors can challenge one another. Check chordless squares too. A residual alone cannot locate the faulty edge. If cyclic preferences are meaningful, let them survive in a pairwise readout with a skew term $x_i^\top Mx_j$, $M^\top=-M$.

## 4. What if a module sent the cost of a constraint?

A module minimizes $L(x)$ subject to $c(x)\le b$. Use the Lagrangian $L+\lambda(c-b)$. Under strong duality, existence of an optimal multiplier and differentiability of the optimal value $V$ at this budget, $V'(b)=-\lambda^*$.

Two experts using their entire budget can benefit very differently from more capacity. Pass marginal values to a scheduler allocating the next small increment. Does utilization alone give a tie? For learned prices, perturb the budget and check the predicted ordering. Discrete allocations need separate justification.

## 5. What can be forgotten, and what is still ambiguous?

If all readouts ignore a global translation, pass centered features. If another readout needs absolute position, retain the center too and enforce invariance only at the relevant head. When new evidence might resolve an ambiguity, averaging valid candidates can put the result outside the feasible set.

For example, alignment peaks at $-1$ and $1$ might have no match at zero. Query both neighborhoods separately before using new evidence to weight them. Keeping branches for later disambiguation only helps if later observations can distinguish them.

## 6. What survives in the difference between two orders?

For linear endomorphisms, inspect $ABx-BAx$. For pooling and a nonlinearity, compare two well-defined computation paths. Squaring before averaging and averaging before squaring differ by

$$\frac1n\sum_i x_i^2-\bar x^2=\frac1n\sum_i(x_i-\bar x)^2.$$

The means of $(-1,1)$ and $(0,0)$ agree, yet the gaps are 1 and 0. Feed that gap to a head that needs to detect disagreement. For a net sum, the mean and count suffice. This identity gives the variance. Differences between arbitrary nonlinear paths have no universal sign or geometric meaning.
