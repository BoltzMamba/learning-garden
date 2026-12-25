---
title: "力扣 198. 打家劫舍"
description: "dp[i] 记录前 i 间房能偷到的最大金额，每间房在偷与不偷之间二选一，时间 O(n)、空间 O(n)。"
category: "practice"
tags: ["dynamic-programming"]
published: "2026-12-25"
problem:
  platform: leetcode
  number: 198
  url: "https://leetcode.cn/problems/house-robber/"
  difficulty: medium
  exam: false
series: "dp-practice"
order: 20
related: ["lc-70-climbing-stairs"]
---

## 题意

给定非负整数数组 `nums` 表示沿街每间房屋的现金金额，不能连续偷窃两间相邻房屋，求一夜内能偷窃到的最高总金额。

## 思路

第 `i` 间房能否偷只受相邻的第 `i - 1` 间房约束；如果偷第 `i` 间，前 `i - 2` 间房怎么选都不会触发警报，可以直接复用前 `i - 2` 间的最优解。

设 `dp[i]` 表示前 `i` 间房能偷到的最大总金额（`dp[0] = 0`，`dp[1] = nums[0]`），对第 `i` 间房（金额 `nums[i - 1]`）存在两种选择：

- **偷第 `i` 间**：`dp[i - 2] + nums[i - 1]`；
- **不偷第 `i` 间**：`dp[i - 1]`。

两者取较大值即可：`dp[i] = max(dp[i - 2] + nums[i - 1], dp[i - 1])`。

## 代码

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

## 复杂度

- 时间：O(n)，单次遍历数组。
- 空间：O(n)，一维 `dp` 数组。

## 优化方向

- **O(1) 空间滚动变量**：`dp[i]` 只依赖 `dp[i - 1]` 和 `dp[i - 2]`，只维护两个变量 `prev2, prev1 = 0, 0`，每步更新 `prev2, prev1 = prev1, max(prev1, prev2 + x)`，空间复杂度可降至 O(1)。
