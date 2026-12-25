---
title: "力扣 70. 爬楼梯"
description: "到达第 i 阶的方法数等于第 i-1 阶与第 i-2 阶之和，线性递推求解，时间 O(n)、空间 O(n)。"
category: "practice"
tags: ["dynamic-programming"]
published: "2026-12-25"
problem:
  platform: leetcode
  number: 70
  url: "https://leetcode.cn/problems/climbing-stairs/"
  difficulty: easy
  exam: false
series: "dp-practice"
order: 10
related: ["lc-198-house-robber", "lc-279-perfect-squares"]
---

## 题意

需要爬 `n` 阶楼梯到达楼顶，每次可以爬 1 或 2 个台阶，求共有多少种不同的方法。

## 思路

最后一步要么从第 `i - 1` 阶迈 1 步上来，要么从第 `i - 2` 阶迈 2 步上来，因此到达第 `i` 阶的方法数等于前两阶之和：`dp[i] = dp[i - 1] + dp[i - 2]`，初始 `dp[0] = 1`、`dp[1] = 1`。

## 代码

```python
class Solution:
    def climbStairs(self, n: int) -> int:
        dp = [0] * (n + 1)
        for i in range(n + 1):
            if i == 0:
                dp[0] = 1
            elif i == 1:
                dp[1] = 1
            else:
                dp[i] = dp[i - 1] + dp[i - 2]
        return dp[n]
```

## 复杂度

- 时间：O(n)，遍历 0 到 `n`。
- 空间：O(n)，一维 `dp` 数组。

## 优化方向

- **O(1) 空间滚动变量**：状态转移只依赖前两项（本质是斐波那契数列），用两个变量滚动更新即可将空间降为 O(1)。
- **矩阵快速幂（O(log n)）**：如果后续遇到 `n` 高达 $10^{18}$ 的同类线性递推题，可以写成 2×2 矩阵乘法并用快速幂在 O(log n) 时间内求解。
