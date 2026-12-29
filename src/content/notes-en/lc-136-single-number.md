---
title: "LeetCode 136. Single Number"
description: "Use the self-cancellation, identity, commutative, and associative properties of bitwise XOR to cancel paired numbers in a single pass; O(n) time and O(1) space."
translation:
  mode: auto
  sourceHash: "sha256:5a90a42686e7b86c69dfcc5b44a32d354bb6033d6fe5a8877a94e6f7ecd98bf7"
  generatedHash: "sha256:6e614ffb0638f17ec5702494f3f256be60ca0b4988833eff41f4f20db96998da"
  rulesVersion: 1
---

## Problem

Given a non-empty array of integers `nums`, every element appears twice except for one. Find that single one.

You must implement a solution with a linear runtime complexity O(n) and use only constant extra space O(1).

## Approach

Without the constant-space constraint, a hash map (dictionary) could count the frequency of each number.

To achieve O(1) space, use the properties of **bitwise XOR (`^`)**: each output bit is `1` if and only if the two corresponding input bits differ, so for any integer:

- Self-cancellation: `A ^ A = 0`
- Identity: `A ^ 0 = A`
- Commutative and associative

XORing all elements together cancels every paired number to `0`:

$$
A \oplus B \oplus B \oplus C \oplus A = (A \oplus A) \oplus (B \oplus B) \oplus C = C
$$

The remaining value is the element that appears only once.

## Code

```python
class Solution:
    def singleNumber(self, nums: List[int]) -> int:
        n = len(nums)
        ret = 0
        for i in range(n):
            ret ^= nums[i]
        return ret
```

## Complexity

- Time: O(n), scanning the array once.
- Space: O(1), using only a constant number of extra variables.
