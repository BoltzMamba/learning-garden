---
title: "力扣 32. 最长有效括号"
description: "以当前位置结尾定义 dp[i]，对 ')' 分前一位是 '(' 还是 ')' 两种情况转移并拼接前段有效子串，时间 O(n)、空间 O(n)。"
category: "practice"
tags: ["dynamic-programming"]
published: "2026-12-25"
problem:
  platform: leetcode
  number: 32
  url: "https://leetcode.cn/problems/longest-valid-parentheses/"
  difficulty: hard
  exam: false
series: "dp-practice"
order: 50
related: ["lc-300-longest-increasing-subsequence"]
---

## 题意

给定只包含 `'('` 和 `')'` 的字符串 `s`，找出最长有效（格式正确且连续）括号子串的长度。

## 思路

这题可以用栈或动态规划解决，这里采用动态规划。

核心性质：有效括号子串一定以 `')'` 结尾，因此所有 `'('` 对应的 dp 值都是 `0`。

代码里采用 1-indexed 定义：`dp[i]` 表示以 `s[i - 1]` 结尾的最长有效括号子串长度（`dp[0] = 0` 作为哨兵，方便处理前段拼接时的边界）。遍历 `i` 从 `1` 到 `n`，记当前字符 `ch = s[i - 1]`：

- 若 `ch == '('`，或 `i == 1` 且 `ch == ')'`：无法形成有效结尾，`dp[i] = 0`。
- 若 `ch == ')'` 且前一个字符 `s[i - 2] == '('`：直接与前一位配对，并接上更前面一段的有效长度，即 `dp[i] = dp[i - 2] + 2`。
- 若 `ch == ')'` 且前一个字符 `s[i - 2] == ')'`：需要跨过以 `s[i - 2]` 结尾的有效子串，找到它前面第一个未被配对的位置 `j = i - dp[i - 1] - 1`（对应字符 `s[j - 1]`）。若 `j > 0` 且 `s[j - 1] == '('`，则配对成功，长度在 `dp[i - 1] + 2` 的基础上，还要把 `j` 之前紧邻的有效子串 `dp[j - 1]` 拼接起来：
  `dp[i] = dp[i - 1] + 2 + dp[j - 1]`。

```text
下标(1-indexed): 1 2 3 4 5 6
字符:            ) ( ( ) ) )
                 j     2 i
```

## 代码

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

## 复杂度

- 时间：O(n)，单次遍历字符串。
- 空间：O(n)，辅助数组 `dp`。

## 优化方向

- **栈做法**：栈底先放一个哨兵下标 `-1`（表示最后一个未匹配的 `')'` 位置）。遇到 `'('` 入栈下标；遇到 `')'` 先弹栈，若栈空则把当前下标作为新哨兵入栈，否则用 `i - stack[-1]` 更新答案。时间 O(n)、空间 O(n)，逻辑比 DP 分类讨论更短。
- **O(1) 空间双向扫描**：从左到右统计 `left`、`right` 数量，相等时更新答案，`right > left` 时清零；再从右到左对称扫一遍（覆盖左括号始终多于右括号的情况，如 `"(()"`），可将空间降到 O(1)。
