---
title: "LeetCode 416. Partition Equal Subset Sum"
description: "Equivalent to choosing a subset summing to half of the total sum; solved as a 0-1 knapsack boolean DP in O(n · half) time and O(n · half) space."
translation:
  mode: auto
  sourceHash: "sha256:f82d0f8ea639761d7ca5740c8d87ff0f12afff8caa8a2b3322f79d8360582cad"
  generatedHash: "sha256:9884726275b3740bf0a1a6a1472eaecfe70de781cc899ea1e6f280e851bb26be"
  rulesVersion: 1
---

## Problem

Given a non-empty array `nums` containing only positive integers, determine whether it can be partitioned into two subsets with equal sum.

## Approach

Partitioning the array into two equal-sum subsets is equivalent to choosing a subset whose elements sum to exactly `half = sum(nums) // 2` (if the total sum is odd, return `False` immediately).

This is a **0-1 knapsack feasibility problem**: let `dp[i][j]` denote whether some subset of the first `i` numbers sums to `j`, with `dp[0][0] = True`.

For the `i`-th number `x = nums[i - 1]`, there are two choices in the final decision:

- **Skip `x`**: the first `i - 1` numbers already reach `j`, i.e. `dp[i - 1][j]`;
- **Take `x`** (when `j >= x`): the first `i - 1` numbers reach `j - x`, i.e. `dp[i - 1][j - x]`.

If either holds, `dp[i][j] = True`. The answer is `dp[n][half]`.

## Code

```python
class Solution:
    def canPartition(self, nums: list[int]) -> bool:
        n = len(nums)
        total = sum(nums)
        if total % 2 != 0:
            return False
        half = total // 2
        dp = [[False] * (half + 1) for _ in range(n + 1)]
        dp[0][0] = True
        for i in range(1, n + 1):
            x = nums[i - 1]
            for j in range(half + 1):
                dp[i][j] = dp[i - 1][j]
                if j >= x and dp[i - 1][j - x]:
                    dp[i][j] = True
        return dp[n][half]
```

## Complexity

- Time: O(n · half), where `half = sum(nums) // 2`.
- Space: O(n · half), for the 2D `dp` table.

## Further Optimization

- **1D rolling array (O(half) space)**: `dp[i]` only depends on the previous row `dp[i - 1]`, so it can be compressed to a 1D array `dp[j]`; for 0-1 knapsack, iterate `j` **backward** (`range(half, x - 1, -1)`) so the same element is not reused within the same iteration.
- **Early pruning and bitset**: if `max(nums) > half`, return `False` immediately; in Python, an integer bitset can represent all reachable sums (`bits = 1`, then `bits |= bits << x` for each `x`, finally checking `(bits >> half) & 1`), which drastically reduces constant factors.
