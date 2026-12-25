---
title: "力扣 438. 找到字符串中所有字母异位词"
description: "用长度为 26 的数组统计频次并维护长度为 len(p) 的定长滑动窗口，逐位比较频次数组，时间 O(26 · n_s)、空间 O(1)。"
category: "practice"
tags: ["fixed-sliding-window"]
published: "2026-12-25"
problem:
  platform: leetcode
  number: 438
  url: "https://leetcode.cn/problems/find-all-anagrams-in-a-string/"
  difficulty: medium
  exam: false
related: []
---

## 题意

给定两个仅含小写英文字母的字符串 `s` 和 `p`，找出 `s` 中所有 `p` 的字母异位词子串，返回这些子串的起始索引。

## 思路

先统计 `p` 中各字母的出现次数，再在 `s` 上维护一个长度等于 `len(p)` 的定长滑动窗口，窗口每向右移动一格，就将新进入窗口的字符频次加 1、移出窗口的字符频次减 1。

由于题目保证只包含小写英文字母，可以用长度为 26 的数组代替哈希表，通过 `ord(c) - ord('a')` 将字母映射到 `0 ~ 25` 的下标，直接比较两个定长数组是否相等即可判断当前窗口是否为异位词。

## 代码

```python
class Solution:
    def findAnagrams(self, s: str, p: str) -> list[int]:
        n_p = len(p)
        n_s = len(s)
        if n_p > n_s:
            return []
        ret = []
        d_p = [0] * 26
        for i in range(n_p):
            ch = ord(p[i]) - ord('a')
            d_p[ch] += 1

        d_s = [0] * 26
        for r in range(n_p):
            ch = ord(s[r]) - ord('a')
            d_s[ch] += 1

        for l in range(n_s - n_p):
            r = l + n_p
            if d_s == d_p:
                ret.append(l)
            d_s[ord(s[r]) - ord('a')] += 1
            d_s[ord(s[l]) - ord('a')] -= 1

        if d_s == d_p:
            ret.append(n_s - n_p)

        return ret
```

## 复杂度

- 时间：O(26 · n_s + n_p)，窗口滑动过程中每次比较两个长度为 26 的数组。
- 空间：O(1)，仅使用两个固定长度为 26 的计数数组（不计答案数组）。

## 优化方向

- **维护差异字母数 `diff` 省去 26 维数组比较**：只开一个差值数组 `cnt`（记录窗口与 `p` 在各字母上的频次差）以及一个变量 `diff`（记录 `cnt[c] != 0` 的字母个数）。窗口滑动时只更新移入和移出这两个字符对应的 `cnt` 与 `diff`，每步判断 `diff == 0` 只需 O(1)，把 26 倍常数也消掉。
