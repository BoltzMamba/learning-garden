---
title: "力扣 42. 接雨水"
description: "预处理每个位置左侧和右侧的最大高度（前后缀分解），单格接水量为 min(left[i], right[i]) - height[i]，时间 O(n)、空间 O(n)。"
category: "practice"
tags: ["opposite-two-pointers"]
published: "2026-12-22"
problem:
  platform: leetcode
  number: 42
  url: "https://leetcode.cn/problems/trapping-rain-water/"
  difficulty: hard
  exam: false
related: []
---

## 题意

给定一个非负整数数组 `height`，表示每个宽度为 1 的柱子的高度，计算下雨之后这些柱子之间一共能接多少雨水。

## 思路

### 核心观察

把每一格看作一个宽度为 1 的独立竖条。第 `i` 格上方能接住的雨水量，取决于它左侧最高柱子和右侧最高柱子中较矮的那一侧，再减去当前柱子自身的高度：

$$
\text{water}[i] = \min(\text{left}[i], \text{right}[i]) - \text{height}[i]
$$

这里把 `left[i]` 定义为区间 `[0, i]` 内的最大高度（包含 `i` 自身），`right[i]` 定义为区间 `[i, n - 1]` 内的最大高度（包含 `i` 自身）。因为包含当前位置自身，所以 $\min(\text{left}[i], \text{right}[i]) \ge \text{height}[i]$ 恒成立，结果不会为负。

### 前后缀分解

如果对每个位置都单独向左、向右扫描找最高柱子，时间复杂度是 O(n²)。实际上相邻位置的左右最大值可以递推复用：

1. 从左到右遍历一次，计算每个位置左侧（含自身）的最大高度 `left[l] = max(left[l - 1], height[l])`；
2. 从右到左遍历一次，计算每个位置右侧（含自身）的最大高度 `right[r] = max(right[r + 1], height[r])`；
3. 再遍历一次数组，累加每个位置的 `min(left[i], right[i]) - height[i]` 即可得到总雨水量。

## 代码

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

## 复杂度

- 时间：O(n)，三次线性遍历（分别计算 `left`、`right` 以及累加雨水量）。
- 空间：O(n)，额外使用 `left` 和 `right` 两个长度为 n 的数组。

## 易错点

1. **首尾边界初始化**：`l == 0` 和 `r == n - 1` 时不能访问 `left[l - 1]` 或 `right[r + 1]`。尤其在 Python 中，`left[-1]` 不会报越界错误，而是会静默读到数组最后一个元素，容易埋下隐蔽 bug。
2. **包含自身避免负数**：`left[i]` 和 `right[i]` 均包含 `height[i]`，保证 `min(left[i], right[i]) - height[i] >= 0`。如果改为只统计严格左/右侧最大值，累加时必须额外与 0 取最大值。
3. **逆序遍历终点**：从右向左遍历时应写 `range(n - 1, -1, -1)`，终点为 `-1` 才能覆盖到下标 `0`。

## 小结

- 看到「每个位置的答案依赖左右两侧的极值」，先想到**前后缀分解**：左右各扫一遍预处理，就能把朴素的 O(n²) 降到 O(n)。
- 如果面试进一步要求把额外空间优化到 O(1)，可以在这个思路上改成相向双指针：左右各维护当前最大高度，较矮那一侧的接水量已经确定，直接结算并向中间移动指针即可。
