---
title: "力扣 136. 只出现一次的数字"
description: "利用异或运算的归零律、恒等律与交换结合律，单次遍历全部元素做异或抵消成对数字，时间 O(n)、空间 O(1)。"
category: "practice"
tags: ["math-algorithms"]
published: "2026-12-29"
problem:
  platform: leetcode
  number: 136
  url: "https://leetcode.cn/problems/single-number/"
  difficulty: easy
  exam: false
related: []
---

## 题意

给你一个非空整数数组 `nums`，除了某个元素只出现一次以外，其余每个元素均出现两次。找出那个只出现了一次的元素。

要求设计并实现线性时间复杂度 O(n) 且仅使用常量额外空间 O(1) 的算法。

## 思路

如果没有常量额外空间的限制，可以用哈希表（字典）统计每个数的出现次数。

要做到 O(1) 空间，可以利用**按位异或（`^`）**的性质：当且仅当两个二进制位不相同时该位结果为 `1`，因此对任意整数都有：

- 归零律：`A ^ A = 0`
- 恒等律：`A ^ 0 = A`
- 满足交换律和结合律

把数组中所有元素依次异或起来，成对出现的元素会两两抵消为 `0`：

$$
A \oplus B \oplus B \oplus C \oplus A = (A \oplus A) \oplus (B \oplus B) \oplus C = C
$$

最终剩下的结果就是只出现了一次的元素。

## 代码

```python
class Solution:
    def singleNumber(self, nums: List[int]) -> int:
        n = len(nums)
        ret = 0
        for i in range(n):
            ret ^= nums[i]
        return ret
```

## 复杂度

- 时间：O(n)，遍历数组一次。
- 空间：O(1)，只使用常数个额外变量。
