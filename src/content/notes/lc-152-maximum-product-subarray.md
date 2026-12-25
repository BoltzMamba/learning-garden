---
title: "力扣 152. 乘积最大子数组"
description: "负负得正会让最小乘积翻转为最大乘积，因此对每个位置同时维护以它结尾的最大和最小乘积，时间 O(n)、空间 O(n)。"
category: "practice"
tags: ["dynamic-programming"]
published: "2026-12-25"
problem:
  platform: leetcode
  number: 152
  url: "https://leetcode.cn/problems/maximum-product-subarray/"
  difficulty: medium
  exam: false
series: "dp-practice"
order: 30
related: []
---

## 题意

给定整数数组 `nums`，找出乘积最大的非空连续子数组，返回该乘积。

## 思路

对每个位置 `i`（对应元素 `x = nums[i - 1]`），以它结尾的连续子数组有两种来源：

- 从当前位置 `x` 重新开始；
- 接在前一个位置结尾的子数组之后。

与最大子数组和不同，乘法存在**负负得正**：只要没遇到 `0`，整数相乘的绝对值不会变小，但遇到负数会翻转大小关系——前一位的最小乘积（最负的值）乘上当前负数后，反而可能成为新的最大乘积。

因此需要同时维护两个状态：`dp[0][i]` 表示以第 `i` 个元素结尾的最大乘积，`dp[1][i]` 表示最小乘积。每一步都在 `x`、`dp[0][i - 1] * x`、`dp[1][i - 1] * x` 三者中分别取最大值和最小值，并用 `dp[0][i]` 更新全局答案。

## 代码

```python
class Solution:
    def maxProduct(self, nums: list[int]) -> int:
        n = len(nums)
        dp = [[1] * (n + 1) for _ in range(2)]
        dp[0][0] = 1  # 最大值
        dp[1][0] = 1  # 最小值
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

## 复杂度

- 时间：O(n)，单次遍历数组。
- 空间：O(n)，两行长度为 `n + 1` 的 `dp` 数组。

## 优化方向

- **O(1) 空间滚动变量**：`dp[0][i]` 和 `dp[1][i]` 只依赖前一个位置的值，可以直接用两个变量 `cur_max, cur_min` 同步更新（用元组解包或临时变量保存旧值，避免先改了 `cur_max` 影响 `cur_min` 的计算），把空间复杂度降到 O(1)。
