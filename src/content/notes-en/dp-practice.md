---
title: "Dynamic Programming Practice Series"
description: "Connecting solved dynamic programming problems by state design and transitions: linear recurrence, multi-state tracking, ending-at-i definitions, unbounded knapsack, partition DP, and 0-1 knapsack."
translation:
  mode: auto
  sourceHash: "sha256:a11bdb5f6a96fe4459068eb3bcd08e3a39ae0b16b4b6bb7d44a7875bc25988c3"
  generatedHash: "sha256:0a23ae4374336c3dd7aa3b579186e542b7d2bb12d9ffc58c6f4a06bf330fc227"
  rulesVersion: 1
---

This series organizes solved dynamic programming problems by **how the state definition and transitions evolve**. The ordered reading list is generated automatically below; here is a quick reference map of the core patterns:

| Pattern | Problem | State definition | Key transition / insight |
|---|---|---|---|
| Linear recurrence | [LC 70. Climbing Stairs](../lc-70-climbing-stairs/) | `dp[i]`: ways to reach step `i` | Sum of the previous two states; the most basic linear recurrence |
| Take or skip | [LC 198. House Robber](../lc-198-house-robber/) | `dp[i]`: max cash from first `i` houses | Adjacent conflict: choose between taking house `i` (+ `dp[i-2]`) or skipping it |
| Multi-state tracking | [LC 152. Maximum Product Subarray](../lc-152-maximum-product-subarray/) | Max / min product ending at `i` | Multiplying two negatives flips ordering, so both max and min must be tracked |
| Ending at `i` | [LC 300. Longest Increasing Subsequence](../lc-300-longest-increasing-subsequence/) | `dp[i]`: LIS length ending at `nums[i]` | Fixing the last element makes transitions possible; answer is `max(dp)` |
| Ending at `i` + concat | [LC 32. Longest Valid Parentheses](../lc-32-longest-valid-parentheses/) | `dp[i]`: longest valid length ending at `s[i-1]` | Transition only on `')'`; jump past the inner valid block, match `'('`, and prepend `dp[j-1]` |
| Unbounded knapsack (min) | [LC 279. Perfect Squares](../lc-279-perfect-squares/) | `dp[i]`: fewest squares summing to `i` | Try every last square `j²`; a generalization of Climbing Stairs |
| Partition DP / unbounded knapsack | [LC 139. Word Break](../lc-139-word-break/) | `dp[i]`: whether prefix `s[:i]` can be formed | Enumerate split point `j` for the last word; order matters |
| 0-1 knapsack (feasibility) | [LC 416. Partition Equal Subset Sum](../lc-416-partition-equal-subset-sum/) | `dp[i][j]`: whether first `i` numbers can sum to `j` | Each number used at most once; equivalent to reaching half the total sum |

### General Optimization Checklist

After getting the baseline DP working, check these common next steps:

- **Space compression**: when `dp[i]` only depends on the previous 1–2 states or the previous row, switch to rolling variables or a 1D rolling array (iterate capacity **backward** for 0-1 knapsack, **forward** for unbounded knapsack).
- **Transition pruning or auxiliary structures**: e.g., cap the inner loop by maximum word length in Word Break, or maintain `tails` + binary search in LIS to reach O(n log n).
- **Non-DP alternatives**: some DP problems have simpler or lower-space solutions (e.g., stack or two-pass scan for LC 32, BFS or Lagrange's four-square theorem for LC 279).
