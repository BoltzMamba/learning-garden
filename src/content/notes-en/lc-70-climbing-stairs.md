---
title: "LeetCode 70. Climbing Stairs"
description: "The number of ways to reach step i equals the sum of ways to reach steps i-1 and i-2; linear DP in O(n) time and O(n) space."
translation:
  mode: auto
  sourceHash: "sha256:95282cd2de9def69919416bc51be9091825b68d6825f8ec7413f20e97a25a447"
  generatedHash: "sha256:721a6009e7058af3303240331aaa8c950f55d03dba15d217104f6d58871faae8"
  rulesVersion: 1
---

## Problem

You are climbing a staircase of `n` steps and can climb 1 or 2 steps at a time. Return the number of distinct ways to reach the top.

## Approach

The last move is either 1 step from `i - 1` or 2 steps from `i - 2`, so the number of ways to reach step `i` is the sum of the previous two: `dp[i] = dp[i - 1] + dp[i - 2]`, with base cases `dp[0] = 1` and `dp[1] = 1`.

## Code

```python
class Solution:
    def climbStairs(self, n: int) -> int:
        dp = [0] * (n + 1)
        for i in range(n + 1):
            if i == 0:
                dp[0] = 1
            elif i == 1:
                dp[1] = 1
            else:
                dp[i] = dp[i - 1] + dp[i - 2]
        return dp[n]
```

## Complexity

- Time: O(n), iterating from 0 to `n`.
- Space: O(n), for the 1D `dp` array.

## Further Optimization

- **O(1) space rolling variables**: the recurrence only depends on the previous two terms (essentially the Fibonacci sequence), so keeping two rolling variables reduces space to O(1).
- **Matrix exponentiation (O(log n))**: for similar linear recurrence problems where `n` can be as large as $10^{18}$, express the transition as a 2×2 matrix multiplication and compute the `n`-th power via fast exponentiation in O(log n) time.
