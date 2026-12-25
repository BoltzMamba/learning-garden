---
title: "力扣 279. 完全平方数"
description: "将每个正整数 i 拆成 (i - j²) + j² 的完全背包最小值 DP，时间 O(n√n)、空间 O(n)。"
category: "practice"
tags: ["dynamic-programming"]
published: "2026-12-25"
problem:
  platform: leetcode
  number: 279
  url: "https://leetcode.cn/problems/perfect-squares/"
  difficulty: medium
  exam: false
series: "dp-practice"
order: 60
related: ["lc-70-climbing-stairs", "lc-139-word-break", "lc-416-partition-equal-subset-sum"]
---

## 题意

给定正整数 `n`，返回和为 `n` 的完全平方数的最少数量。

## 思路

对于整数 `i`，组成它的最少完全平方数个数，等于枚举最后一个加入的完全平方数 `j²`（`1 <= j² <= i`）后，取 `dp[i - j²] + 1` 的最小值，思路类似力扣 70 爬楼梯，本质是**完全背包求最少物品数**。

对于任意正整数 `i`，不超过 `i` 的最大完全平方数对应 `k = math.isqrt(i)`，内层只需枚举 `j` 从 `1` 到 `k`，保证 `i - j² >= 0` 不越界。

## 代码

```python
import math


class Solution:
    def numSquares(self, n: int) -> int:
        dp = [n + 1] * (n + 1)
        dp[0] = 0

        for i in range(1, n + 1):
            k = math.isqrt(i)  # 满足 k*k <= i 的最大整数 k
            for j in range(1, k + 1):
                dp[i] = min(dp[i - j * j] + 1, dp[i])
        return dp[n]
```

## 复杂度

- 时间：O(n√n)，外层遍历到 `n`，内层最多枚举 √i 次。
- 空间：O(n)，一维 `dp` 数组。

## 优化方向

- **BFS 最短路**：把 `n` 当作起点、每次减去一个完全平方数当作走一步，求走到 `0` 的最少步数。由于答案至多为 4，BFS 搜索深度很浅，配合去重集合实际运行往往比完整填表更快。
- **数学定理（O(√n) 时间、O(1) 空间）**：根据拉格朗日四平方和定理，任何正整数都能写成至多 4 个完全平方数之和；结合勒让德三平方和定理（当且仅当 $n = 4^a(8b + 7)$ 时答案为 4），可直接分类判断答案是 1、2、3 还是 4。
