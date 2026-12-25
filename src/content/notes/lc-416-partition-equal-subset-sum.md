---
title: "力扣 416. 分割等和子集"
description: "等价于从数组中选出若干个数使其和恰好为总和的一半，转化为 0-1 背包布尔 DP，时间 O(n · half)、空间 O(n · half)。"
category: "practice"
tags: ["dynamic-programming"]
published: "2026-12-25"
problem:
  platform: leetcode
  number: 416
  url: "https://leetcode.cn/problems/partition-equal-subset-sum/"
  difficulty: medium
  exam: false
series: "dp-practice"
order: 80
related: ["lc-279-perfect-squares", "lc-139-word-break"]
---

## 题意

给定只包含正整数的非空数组 `nums`，判断是否可以将其分割成两个元素和相等的子集。

## 思路

把数组分成两个和相等的子集，等价于：能否从数组中选出若干个数，使它们的和恰好等于数组总和的一半 `half = sum(nums) // 2`（若总和为奇数，直接返回 `False`）。

这本质上是一个 **0-1 背包可行性问题**：设 `dp[i][j]` 表示前 `i` 个数中能否选出若干个数，使其和恰好为 `j`。初始化 `dp[0][0] = True`。

对于第 `i` 个数 `x = nums[i - 1]`，最后一步决策有两种情况：

- **不选 `x`**：前 `i - 1` 个数已经能凑出 `j`，即 `dp[i - 1][j]`；
- **选 `x`**（前提 `j >= x`）：前 `i - 1` 个数能凑出 `j - x`，即 `dp[i - 1][j - x]`。

两者满足其一则 `dp[i][j] = True`，最终返回 `dp[n][half]`。

## 代码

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

## 复杂度

- 时间：O(n · half)，其中 `half = sum(nums) // 2`。
- 空间：O(n · half)，二维 `dp` 表。

## 优化方向

- **一维滚动数组（空间 O(half)）**：`dp[i]` 只依赖上一行 `dp[i - 1]`，可压缩为一维数组 `dp[j]`；注意 0-1 背包内层 `j` 必须**从大到小**遍历（`range(half, x - 1, -1)`），避免同一个数在当前轮被重复选取。
- **提前剪枝与位运算**：若 `max(nums) > half` 可直接返回 `False`；在 Python 中还可以用整数 bitset 表示所有可达的和（初始 `bits = 1`，每遇到 `x` 执行 `bits |= bits << x`，最后检查 `(bits >> half) & 1`），大幅降低时间常数。
