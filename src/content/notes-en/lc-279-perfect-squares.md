---
title: "LeetCode 279. Perfect Squares"
description: "Unbounded knapsack minimum-count DP splitting each integer i into (i - j²) + j², in O(n√n) time and O(n) space."
translation:
  mode: auto
  sourceHash: "sha256:5417128ad6da6119df0a512f6dcdeab46fdd4996d662dec1b5d3dfb7bf0e8636"
  generatedHash: "sha256:ba12714bab96a30e37a23d5b33d25d7ea08efdcb4710ee8eb3938ba81d57e5de"
  rulesVersion: 1
---

## Problem

Given a positive integer `n`, return the least number of perfect square numbers that sum to `n`.

## Approach

For any integer `i`, the minimum number of perfect squares summing to `i` is found by trying every last perfect square `j²` (`1 <= j² <= i`) and taking the minimum of `dp[i - j²] + 1`. The transition is similar to LeetCode 70 (Climbing Stairs) and is an **unbounded knapsack minimum-items DP**.

For any positive integer `i`, the largest integer `k` with `k² <= i` is `k = math.isqrt(i)`, so the inner loop only iterates `j` from `1` to `k`, ensuring `i - j² >= 0` never goes out of bounds.

## Code

```python
import math


class Solution:
    def numSquares(self, n: int) -> int:
        dp = [n + 1] * (n + 1)
        dp[0] = 0

        for i in range(1, n + 1):
            k = math.isqrt(i)  # largest integer k with k*k <= i
            for j in range(1, k + 1):
                dp[i] = min(dp[i - j * j] + 1, dp[i])
        return dp[n]
```

## Complexity

- Time: O(n√n), iterating up to `n` in the outer loop and up to √i in the inner loop.
- Space: O(n), for the 1D `dp` array.

## Further Optimization

- **BFS shortest path**: treat `n` as the starting node and subtracting a perfect square as one step, then search for the shortest path to `0`. Because the answer is at most 4, BFS stays very shallow and with a visited set often runs faster than filling the full DP table.
- **Number theory (O(√n) time, O(1) space)**: by Lagrange's four-square theorem, every positive integer is the sum of at most 4 squares; combined with Legendre's three-square theorem (the answer is 4 if and only if $n = 4^a(8b + 7)$), you can classify the answer directly as 1, 2, 3, or 4.
