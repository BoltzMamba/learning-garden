---
title: "力扣 19. 删除链表的倒数第 N 个结点"
description: "引入虚拟头节点 dummy，快指针先走 n 步后与慢指针同步前进，快指针到末尾时慢指针正好停在待删节点的前驱，时间 O(L)、空间 O(1)。"
category: "practice"
tags: ["linked-list"]
published: "2026-12-29"
problem:
  platform: leetcode
  number: 19
  url: "https://leetcode.cn/problems/remove-nth-node-from-end-of-list/"
  difficulty: medium
  exam: false
related: ["lc-234-palindrome-linked-list"]
---

## 题意

给你一个链表，删除链表的倒数第 `n` 个结点，并且返回链表的头结点。

## 思路

用**前后双指针 + 虚拟头节点（`dummy`）**在一次遍历内完成定位与删除：

1. 让快指针 `fst` 从 `head` 出发先向前走 `n` 步。
2. 构造虚拟头节点 `dummy`，令 `dummy.next = head`，让慢指针 `sec` 从 `dummy` 出发。此时 `fst` 与 `sec` 之间相隔 `n + 1` 步。
3. 只要 `fst` 不为空，就让 `fst` 和 `sec` 同步各前进一步。
4. 当 `fst` 走到链表末尾（变为 `None`）时，`sec` 正好停在**倒数第 `n` 个节点的前驱节点**（即倒数第 `n + 1` 个节点）。
5. 执行 `sec.next = sec.next.next` 跳过目标节点，最后返回 `dummy.next`。

## 代码

```python
class Solution:
    def removeNthFromEnd(self, head: ListNode | None, n: int) -> ListNode | None:
        fst = head
        for i in range(n):
            fst = fst.next

        dummy = ListNode(0)
        dummy.next = head
        sec = dummy
        while fst:
             fst = fst.next
             sec = sec.next
        sec.next = sec.next.next
        return dummy.next
```

## 复杂度

- 时间：O(L)，其中 `L` 为链表长度，快指针只遍历链表一次。
- 空间：O(1)，仅使用常数个指针变量和单个虚拟头节点。

## 易错点

- **为什么要加 `dummy` 节点**：当删除的正好是原头节点（即 `n == L`）时，`fst` 先走 `n` 步后直接变成 `None`，循环不执行；此时 `sec` 停在 `dummy`，`sec.next = sec.next.next` 可以统一处理删除头节点，不需要额外写特判。
- **停在待删节点的前驱**：单链表删除节点需要修改前一个节点的 `next`，所以 `sec` 从 `dummy`（而不是 `head`）起步，刚好比 `fst` 多落后一步。
