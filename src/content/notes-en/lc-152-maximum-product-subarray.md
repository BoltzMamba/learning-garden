---
title: "LeetCode 152. Maximum Product Subarray"
description: "Multiplying two negatives can turn the smallest product into the largest, so track both the maximum and minimum product ending at each position; O(n) time and O(n) space."
translation:
  mode: auto
  sourceHash: "sha256:b3ad5dc3eca21583bfbcee1ac8c21ea59257f8f0fb0672ea97876929378fa3b8"
  generatedHash: "sha256:1e5693c6575c1179dceb070bf297f02af5edcdfb3e81a8551926964632b5587f"
  rulesVersion: 1
---

## Problem

Given an integer array `nums`, find a contiguous non-empty subarray that has the largest product, and return that product.

## Approach

At each position `i` (with element `x = nums[i - 1]`), a contiguous subarray ending here comes from one of two choices:

- start fresh at `x`;
- extend the subarray ending at the previous position.

Unlike maximum subarray sum, multiplication has **sign flips**: as long as no `0` is encountered, the magnitude of an integer product never decreases, but multiplying by a negative number reverses ordering—the smallest (most negative) product ending at the previous index can become the largest product once multiplied by a negative `x`.

Therefore we maintain two states at every index: `dp[0][i]` for the maximum product ending at the `i`-th element, and `dp[1][i]` for the minimum product. At each step, take the max and min of `x`, `dp[0][i - 1] * x`, and `dp[1][i - 1] * x`, and update the global answer with `dp[0][i]`.

## Code

```python
class Solution:
    def maxProduct(self, nums: list[int]) -> int:
        n = len(nums)
        dp = [[1] * (n + 1) for _ in range(2)]
        dp[0][0] = 1  # maximum
        dp[1][0] = 1  # minimum
        ret = nums[0]
        for i in range(1, n + 1):
            x = nums[i - 1]
            ma = dp[0][i - 1] * x
            mi = dp[1][i - 1] * x
            dp[0][i] = max(x, ma, mi)
            dp[1][i] = min(x, ma, mi)
            ret = max(ret, dp[0][i])
        return ret
```

## Complexity

- Time: O(n), a single pass over the array.
- Space: O(n), for the two DP rows of length `n + 1`.

## Further Optimization

- **O(1) space rolling variables**: `dp[0][i]` and `dp[1][i]` only depend on the previous index, so two scalar variables `cur_max, cur_min` updated simultaneously (via tuple unpacking or temporaries so updating `cur_max` does not overwrite the value needed by `cur_min`) reduce space to O(1).
