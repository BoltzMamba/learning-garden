---
title: "LeetCode 238. Product of Array Except Self"
description: "Precompute prefix and suffix products for each index and multiply them together without division; O(n) time and O(n) space."
translation:
  mode: auto
  sourceHash: "sha256:bc6b79d8eeb4a7e185a9709fe550854d75c343cde209f55a859deb5263aec99e"
  generatedHash: "sha256:493aeeb13f3d1b2e8ec589f6f534888fd339892743132c96a399c77375656626"
  rulesVersion: 1
---

## Problem

Given an integer array `nums`, return an array `answer` such that `answer[i]` is equal to the product of all the elements of `nums` except `nums[i]`.

The product of any prefix or suffix of `nums` is guaranteed to fit in a 32-bit integer. You must write an algorithm that runs in O(n) time and **without using the division operation**.

## Approach

If division were allowed, computing the total product and dividing by each element would be the most direct approach (with extra handling for zeros).

Since division is prohibited, use **prefix/suffix decomposition** (similar in spirit to the left/right maximum precomputation in [[lc-42-trapping-rain-water]]):

1. Store in `left[i]` the product of all elements to the left of `nums[i]` (`left[0] = 1`).
2. Store in `right[i]` the product of all elements to the right of `nums[i]` (`right[n - 1] = 1`).
3. In a single pass, compute `left[i]` from left to right and `right[n - 1 - i]` from right to left simultaneously.
4. Finally, multiply `left[i] * right[i]` at each index to obtain the product of all elements except self.

## Code

```python
class Solution:
    def productExceptSelf(self, nums: list[int]) -> list[int]:
        n = len(nums)
        left = [1] * n
        right = [1] * n
        times = [1] * n
        for i in range(1,n):
            left[i] = nums[i-1] * left[i-1]
            right[n-1-i] = nums[n-i] * right[n-i]
        for i in range(n):
            times[i] = left[i] * right[i]
        return times
```

## Complexity

- Time: O(n), two linear passes.
- Space: O(n), using two auxiliary arrays `left` and `right` (excluding the output array).

## Further Optimization

- **O(1) extra space (excluding the output array)**: store prefix products directly in the output array `answer`, then sweep from right to left with a running scalar `suffix = 1` and multiply it into `answer[i]`, eliminating both `left` and `right`.
