---
title: "LeetCode 42. Trapping Rain Water"
description: "Precompute the maximum height to the left and right of each position (prefix/suffix decomposition); each cell traps min(left[i], right[i]) - height[i], in O(n) time and O(n) space."
translation:
  mode: auto
  sourceHash: "sha256:f57419124e13e34f4949dab36cd806f2b961a13ba90ac6bfc4f660842a4196cc"
  generatedHash: "sha256:337327ddfab4d3125866b278c61fc815b454b4c7251effc856aedf35e22b68fa"
  rulesVersion: 1
---

## Problem

Given an array of non-negative integers `height` representing bars of width 1, compute how much rain water can be trapped between the bars after raining.

## Approach

### Key observation

Treat each cell as an independent vertical column of width 1. The amount of water trapped above cell `i` is bounded by the shorter of the tallest bar on its left and the tallest bar on its right, minus its own height:

$$
\text{water}[i] = \min(\text{left}[i], \text{right}[i]) - \text{height}[i]
$$

Here `left[i]` is defined as the maximum height over `[0, i]` (including `i` itself), and `right[i]` as the maximum height over `[i, n - 1]` (including `i` itself). Because the current cell is included, $\min(\text{left}[i], \text{right}[i]) \ge \text{height}[i]$ always holds and the result is never negative.

### Prefix and suffix decomposition

Scanning left and right from every position independently takes O(n²) time. Because adjacent positions share their running maxima, we can compute them iteratively:

1. Scan from left to right to compute the maximum height to the left (inclusive) of each position: `left[l] = max(left[l - 1], height[l])`.
2. Scan from right to left to compute the maximum height to the right (inclusive) of each position: `right[r] = max(right[r + 1], height[r])`.
3. Make a final pass over the array, summing `min(left[i], right[i]) - height[i]` at every index to obtain the total water trapped.

## Code

```python
class Solution:
    def trap(self, height: list[int]) -> int:
        n = len(height)
        left = [0] * n
        right = [0] * n

        for l in range(n):
            if l == 0:
                left[l] = height[l]
                continue
            if height[l] > left[l-1]:
                left[l] = height[l]
            else:
                left[l] = left[l-1]

        for r in range(n-1,-1,-1):
            if r == n-1:
                right[r] = height[r]
                continue
            if height[r] > right[r+1]:
                right[r] = height[r]
            else:
                right[r] = right[r+1]

        total = 0

        for i in range(n):
            if left[i]<right[i]:
                rain = left[i]
            else:
                rain = right[i]
            total += rain - height[i]

        return total
```

## Complexity

- Time: O(n), with three linear passes (computing `left`, computing `right`, and accumulating the trapped water).
- Space: O(n), for the two auxiliary arrays `left` and `right` of length n.

## Pitfalls

1. **Boundary initialization**: when `l == 0` or `r == n - 1`, do not access `left[l - 1]` or `right[r + 1]`. In Python especially, `left[-1]` does not raise an out-of-bounds error—it silently reads the last element of the list, introducing a subtle bug.
2. **Including the current bar avoids negative values**: including `height[i]` in both `left[i]` and `right[i]` guarantees `min(left[i], right[i]) - height[i] >= 0`. If you instead track strict left/right maxima, you must clamp each term with `max(0, ...)`.
3. **Reverse loop bound**: when scanning right to left, use `range(n - 1, -1, -1)` so the stop value `-1` still covers index `0`.

## Takeaway

- When each position's contribution depends on extreme values to its left and right, think of **prefix/suffix decomposition** first: one forward pass and one backward pass reduce a naive O(n²) scan to O(n).
- If an interviewer asks to reduce extra space to O(1), this same idea extends directly to opposite-direction two pointers: maintain the running left and right maxima, and since the shorter side's water level is already determined, settle that cell and move its pointer inward.
