---
title: "LeetCode 32. Longest Valid Parentheses"
description: "Define dp[i] as the longest valid parentheses substring ending at position i, handle ')' depending on whether the previous character is '(' or ')', and concatenate any preceding valid substring; O(n) time and O(n) space."
translation:
  mode: auto
  sourceHash: "sha256:1613987c6ed38a812dafaac5c9dc4ee56aa5ed46615bf2a99936e4c4e3d946fd"
  generatedHash: "sha256:6f5cafa2d9b0d14806bd2c17c8a25d48486a6d2ce86803102e6effd4de5b7727"
  rulesVersion: 1
---

## Problem

Given a string `s` containing only `'('` and `')'`, return the length of the longest valid (well-formed and contiguous) parentheses substring.

## Approach

This problem can be solved with a stack or dynamic programming; here we use dynamic programming.

Key property: a valid parentheses substring must end with `')'`, so every `'('` has a DP value of `0`.

The code uses 1-indexed DP: `dp[i]` is the length of the longest valid parentheses substring ending at `s[i - 1]` (`dp[0] = 0` acts as a sentinel to simplify boundary handling when concatenating a preceding substring). Iterate `i` from `1` to `n` and let `ch = s[i - 1]`:

- If `ch == '('`, or `i == 1` and `ch == ')'`: no valid substring can end here, so `dp[i] = 0`.
- If `ch == ')'` and `s[i - 2] == '('`: this `')'` pairs directly with the previous `'('` and extends whatever valid substring ended before it, so `dp[i] = dp[i - 2] + 2`.
- If `ch == ')'` and `s[i - 2] == ')'`: skip over the valid substring ending at `s[i - 2]` to find the first unmatched position before it, `j = i - dp[i - 1] - 1` (corresponding to `s[j - 1]`). If `j > 0` and `s[j - 1] == '('`, they form a valid pair, and we also concatenate any adjacent valid substring ending right before `j`:
  `dp[i] = dp[i - 1] + 2 + dp[j - 1]`.

```text
Index (1-indexed): 1 2 3 4 5 6
Char:              ) ( ( ) ) )
                   j     2 i
```

## Code

```python
class Solution:
    def longestValidParentheses(self, s: str) -> int:
        n = len(s)
        dp = [0] * (n + 1)
        dp[0] = 0
        for i in range(1, n + 1):
            ch = s[i - 1]
            if ch == '(':
                dp[i] = 0
            elif i >= 2 and ch == ')' and s[i - 2] == '(':
                dp[i] = dp[i - 2] + 2
            elif i >= 2 and ch == ')' and s[i - 2] == ')':
                j = i - dp[i - 1] - 1
                if j > 0 and s[j - 1] == '(':
                    dp[i] = dp[i - 1] + 2 + dp[j - 1]
            else:  # i == 1 and ch == ')'
                dp[i] = 0
        return max(dp)
```

## Complexity

- Time: O(n), a single pass over the string.
- Space: O(n), for the `dp` array.

## Further Optimization

- **Stack approach**: initialize the stack with a sentinel index `-1` (representing the last unmatched `')'`). Push indices of `'('`; on `')'`, pop the top, and if the stack becomes empty push the current index as the new sentinel, otherwise update the answer with `i - stack[-1]`. Still O(n) time and O(n) space, with simpler casework than DP.
- **O(1) space two-pass scan**: scan left to right counting `left` and `right` parentheses, updating the answer whenever `left == right` and resetting both to `0` when `right > left`; then scan symmetrically right to left (to handle cases with excess `'('` such as `"(()"`), reducing space to O(1).
