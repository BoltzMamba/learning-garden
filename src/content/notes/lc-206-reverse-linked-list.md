---
title: "力扣 206. 反转链表"
description: "迭代三指针逐个反转节点指向，先断开原头节点的 next 避免成环，时间 O(n)、空间 O(1)。"
category: "practice"
tags: ["linked-list"]
published: "2026-12-26"
problem:
  platform: leetcode
  number: 206
  url: "https://leetcode.cn/problems/reverse-linked-list/"
  difficulty: easy
  exam: false
related: []
---

## 题意

给定单链表的头节点 `head`，反转链表并返回反转后的头节点。

## 思路

采用迭代写法，逐个把节点的 `next` 指针反向：

1. 空链表直接返回 `None`。
2. 令 `cur = head`、`nxt1 = cur.next`，先把原头节点的 `cur.next` 置为 `None`（否则反转后原头节点和第二个节点会互相指向形成环）。
3. 只要 `nxt1` 不为空，就先用 `nxt2 = nxt1.next` 保存后续链表，再将 `nxt1.next = cur` 完成反转，最后把 `cur` 和 `nxt1` 整体后移一位。
4. 循环结束时 `cur` 指向原链表的尾节点，即新链表的头节点。

## 代码

```python
# Definition for singly-linked list.
# class ListNode:
#     def __init__(self, val=0, next=None):
#         self.val = val
#         self.next = next
class Solution:
    def reverseList(self, head: ListNode | None) -> ListNode | None:
        if not head:
            return None
        cur = head
        nxt1 = cur.next
        cur.next = None
        while nxt1:
            nxt2 = nxt1.next
            nxt1.next = cur
            cur = nxt1
            nxt1 = nxt2

        return cur
```

## 复杂度

- 时间：O(n)，每个节点仅访问一次。
- 空间：O(1)，只使用常数个指针变量。

## 优化方向

- **精简边界处理**：把已反转部分的头指针初始设为 `prev = None`，当前节点设为 `cur = head`，循环条件写 `while cur:`，这样空链表和断开原头节点都自动处理，不需要额外 `if not head`。
- **递归写法（后续补充）**：递归反转 `head.next` 之后的子链表，再通过 `head.next.next = head` 和 `head.next = None` 把当前节点接到尾部；时间 O(n)，递归栈空间 O(n)。
