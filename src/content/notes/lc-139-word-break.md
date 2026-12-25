---
title: "力扣 139. 单词拆分"
description: "划分型 DP：dp[i] 表示前 i 个字符能否被字典拼出，枚举最后一段切分点 j 并用哈希集合查表，时间 O(n³)、空间 O(n + Σ|w|)。"
category: "practice"
tags: ["partition-dp"]
published: "2026-12-25"
problem:
  platform: leetcode
  number: 139
  url: "https://leetcode.cn/problems/word-break/"
  difficulty: medium
  exam: false
series: "dp-practice"
order: 70
related: ["lc-279-perfect-squares", "lc-416-partition-equal-subset-sum"]
---

## 题意

给定字符串 `s` 和字符串列表 `wordDict`，判断能否用字典中的一个或多个单词拼接出 `s`（单词可重复使用，不要求全部用到）。

## 思路

用背包/划分的视角思考：**假设前 `i` 个字符已经拼好，最后放进去的是哪一段单词？放进去之前，剩余前缀是否也能被合法拼出？**

- 0-1 背包：每个物品最多用一次；
- 完全背包：每个物品可以重复使用。本题单词可重复使用且拼接顺序有关，属于**完全背包（求排列）/ 划分型 DP**。

设 `dp[i]` 表示前缀 `s[:i]` 能否被字典拼接出来，初始 `dp[0] = True`。对于每个位置 `i`，枚举切分点 `j`（`0 <= j < i`）：只要 `dp[j]` 为真且子串 `s[j:i]` 在字典中，就有 `dp[i] = True`，可以直接 `break`。先把 `wordDict` 转成 `set` 以加速查找。

## 代码

```python
class Solution:
    def wordBreak(self, s: str, wordDict: list[str]) -> bool:
        wd = set(wordDict)  # 提高查询效率
        n = len(s)
        dp = [False] * (n + 1)
        dp[0] = True
        for i in range(1, n + 1):
            for j in range(i):
                if dp[j] and s[j:i] in wd:
                    dp[i] = True
                    break
        return dp[n]
```

## 复杂度

- 时间：最坏 O(n³)（两层循环共 O(n²) 次转移，每次切片 `s[j:i]` 及哈希最坏 O(n)）。
- 空间：O(n + Σ|w|)，`dp` 数组与字典集合 `wd`。

## 优化方向

- **按最大单词长度剪枝**：记录字典中最长单词的长度 `max_len`，内层 `j` 只需枚举 `[max(0, i - max_len), i - 1]`（且倒序枚举更早命中短词），时间降为 O(n · L²)，其中 `L = max_len`。
- **字典树（Trie）**：将 `wordDict` 建成 Trie，从每个 `dp[j] == True` 的位置沿 Trie 向右逐字符匹配，省去反复字符串切片与哈希计算的开销。
