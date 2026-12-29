---
title: "力扣 238. 除自身以外数组的乘积"
description: "前后缀分解预处理每个位置左侧与右侧的元素乘积，相乘得到除自身以外的乘积，无需除法，时间 O(n)、空间 O(n)。"
category: "practice"
tags: ["prefix-sum"]
published: "2026-12-29"
problem:
  platform: leetcode
  number: 238
  url: "https://leetcode.cn/problems/product-of-array-except-self/"
  difficulty: medium
  exam: false
related: ["lc-42-trapping-rain-water"]
---

## 题意

给你一个整数数组 `nums`，返回数组 `answer`，其中 `answer[i]` 等于 `nums` 中除 `nums[i]` 之外其余各元素的乘积。

题目保证任意前缀和后缀的乘积都在 32 位整数范围内。要求**不要使用除法**，且在 O(n) 时间内完成。

## 思路

如果允许用除法，把全部元素乘起来再逐个位置相除是最直接的想法（还需要额外处理元素为 `0` 的情况）。

题目禁止除法，可以改用**前后缀分解**（思路和 [[lc-42-trapping-rain-water]] 的左右最值预处理类似）：

1. 用 `left[i]` 记录 `nums[i]` 左侧所有元素的乘积（`left[0] = 1`）。
2. 用 `right[i]` 记录 `nums[i]` 右侧所有元素的乘积（`right[n - 1] = 1`）。
3. 一次循环同时从左到右递推 `left[i]`、从右到左递推 `right[n - 1 - i]`。
4. 最后逐位计算 `left[i] * right[i]` 即为除自身以外其余各元素的乘积。

## 代码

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

## 复杂度

- 时间：O(n)，两次线性遍历。
- 空间：O(n)，使用了 `left` 和 `right` 两个辅助数组（不计输出数组）。

## 优化方向

- **O(1) 额外空间（不计输出数组）**：直接把前缀积存进输出数组 `answer`，再从右到左用一个标量 `suffix = 1` 动态累乘后缀积并乘回 `answer[i]`，即可省去 `left` 和 `right` 数组。
