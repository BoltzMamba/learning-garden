---
title: "LeetCode 198. House Robber"
description: "Let dp[i] record the maximum amount robbed from the first i houses, choosing at each house whether to rob or skip; O(n) time and O(n) space."
translation:
  mode: auto
  sourceHash: "sha256:059942e8bc0df266fcc277b23113284e935b80c1aaecbc6aa8e6e471e0a7ad6b"
  generatedHash: "sha256:90d8a5e13c7e92af2e3702a5cb106f12d70fb9455afb0231c4eb3fc53a466990"
  rulesVersion: 1
---

## Problem

Given a non-negative integer array `nums` representing the cash in each house along a street, return the maximum amount you can rob in one night without robbing two adjacent houses.

## Approach

Whether house `i` can be robbed depends only on the adjacent house `i - 1`; if we rob house `i`, any valid plan for the first `i - 2` houses will not conflict with it, so we can reuse the optimal result for the first `i - 2` houses directly.

Let `dp[i]` be the maximum amount that can be robbed from the first `i` houses (`dp[0] = 0`, `dp[1] = nums[0]`). For the `i`-th house (with cash `nums[i - 1]`), there are two choices:

- **Rob house `i`**: `dp[i - 2] + nums[i - 1]`;
- **Skip house `i`**: `dp[i - 1]`.

Take the larger of the two: `dp[i] = max(dp[i - 2] + nums[i - 1], dp[i - 1])`.

## Code

```python
class Solution:
    def rob(self, nums: list[int]) -> int:
        n = len(nums)
        dp = [0] * (n + 1)
        dp[0] = 0
        for i in range(1, n + 1):
            if i == 1:
                dp[i] = nums[i - 1]
            else:
                dp[i] = max(dp[i - 2] + nums[i - 1], dp[i - 1])
        return dp[n]
```

## Complexity

- Time: O(n), a single pass over the array.
- Space: O(n), for the 1D `dp` array.

## Further Optimization

- **O(1) space rolling variables**: `dp[i]` only depends on `dp[i - 1]` and `dp[i - 2]`, so keeping two variables `prev2, prev1 = 0, 0` and updating `prev2, prev1 = prev1, max(prev1, prev2 + x)` at each step reduces space to O(1).
