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

迭代写法，逐个把节点的 `next` 指针反向：

1. 空链表直接返回 `None`。
2. 令 `cur = head`、`nxt1 = cur.next`，先把原头节点的 `cur.next` 置为 `None`（否则反转后原头节点和第二个节点会互相指向形成环）。
3. 只要 `nxt1` 不为空，就先用 `nxt2 = nxt1.next` 保存后续链表，再将 `nxt1.next = cur` 完成反转，最后把 `cur` 和 `nxt1` 整体后移一位。
4. 循环结束时 `cur` 指向原链表的尾节点，即新链表的头节点。

递归写法：

我的思路是利用递归先遍历到链表末尾，再在递归回溯的过程中逐层反转节点之间的连接关系。
1. 从头节点开始，将当前节点 cur 作为递归函数的输入。
2. 当 cur.next == None 时，说明已经到达原链表的尾节点，将其记录为反转后的新头节点 new_head，并开始递归回溯。
3. 每一层递归接收下一层返回的节点 pre，该节点实际上就是原链表中当前节点的下一个节点。通过 pre.next = cur 反转两个节点之间的连接关系，再返回当前节点 cur，供上一层递归继续反转。
4. 当所有递归结束时，将原头节点的 next 设置为 None，断开原有连接。
5. 最终返回此前记录的 new_head，完成整个链表的反转。

## 代码

迭代：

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

递归：

```python
# Definition for singly-linked list.
# class ListNode:
#     def __init__(self, val=0, next=None):
#         self.val = val
#         self.next = next
class Solution:
    def reverseList(self, head: ListNode | None) -> ListNode | None:
        if head == None:
            return None

        cur = head
        new_head = None

        def rev(cur: ListNode | None) -> ListNode | None:
            nonlocal new_head
            nxt1 = cur.next

            if nxt1 == None:
                new_head = cur
                return new_head
            else:
                pre = rev(nxt1)
                pre.next = cur
                return cur
        pre = rev(cur)
        pre.next = None

        return new_head
```

递归的优化思路：

从头开始遍历，每经过一个节点，就将它的指针指向前一个节点。

```python
class Solution:
    def reverseList(self, head: ListNode | None) -> ListNode | None:
        if head is None or head.next is None:
            return head

        nxt1 = head.next
        nxt2 = head.next.next

        new_head = self.reverseList(nxt1)

        nxt1.next = head
        head.next = None

        return new_head
```

## 复杂度

- 时间：O(n)，每个节点仅访问一次。
- 空间：O(1)，只使用常数个指针变量。

## 优化方向

- **精简边界处理**：把已反转部分的头指针初始设为 `prev = None`，当前节点设为 `cur = head`，循环条件写 `while cur:`，这样空链表和断开原头节点都自动处理，不需要额外 `if not head`。
- **递归写法（后续补充）**：递归反转 `head.next` 之后的子链表，再通过 `head.next.next = head` 和 `head.next = None` 把当前节点接到尾部；时间 O(n)，递归栈空间 O(n)。
