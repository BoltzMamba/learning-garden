---
title: "力扣 234. 回文链表"
description: "快慢指针寻找链表中点的同时原地反转前半部分，奇数长度跳过正中节点后逐个比对，时间 O(n)、空间 O(1)。"
category: "practice"
tags: ["linked-list"]
published: "2026-12-28"
problem:
  platform: leetcode
  number: 234
  url: "https://leetcode.cn/problems/palindrome-linked-list/"
  difficulty: easy
  exam: false
related: ["lc-206-reverse-linked-list"]
---

## 题意

给定单链表的头节点 `head`，判断该链表是否为回文链表（正着读和倒着读节点值序列完全相同）。如果是返回 `True`，否则返回 `False`。

## 思路

用**快慢指针**一次遍历找到链表中点，并在慢指针前进的同时顺手把前半部分链表原地反转（反转手法同 [[lc-206-reverse-linked-list]]），最后从中间向两边逐个比对。

说实话这个做法并不比直接用一个数组记录链表值简单。

## 代码

```python
class Solution:
    def isPalindrome(self, head: Optional[ListNode]) -> bool:
        fast = head
        slow = head
        pre = None

        # 寻找中点，同时反转前半部分
        while fast and fast.next:
            fast = fast.next.next

            nxt = slow.next
            slow.next = pre
            pre = slow
            slow = nxt

        # 奇数长度，跳过中间节点
        if fast:
            slow = slow.next

        # 比较两部分
        while pre and slow:
            if pre.val != slow.val:
                return False
            pre = pre.next
            slow = slow.next

        return True
```

## 复杂度

- 时间：O(n)，快慢指针遍历半程（fast 走完全程），比对再遍历半程，每个节点访问常数次。
- 空间：O(1)，仅使用 `fast`、`slow`、`pre`、`nxt` 常数个指针变量，满足进阶要求。

## 易错点

- **先移动 `fast` 再改 `slow.next`**：循环里必须先执行 `fast = fast.next.next`，再反转 `slow.next`。因为第一步时 `fast` 和 `slow` 都在 `head`，如果先改了 `slow.next = pre`，`fast.next` 就会被破坏。
- **奇数长度跳过中点**：判断条件是 `if fast:`（而不是 `if fast.next:`），因为偶数长度退出时 `fast is None`，奇数长度退出时 `fast` 停在最后一个节点。
- **是否需要恢复链表**：当前做法原地修改了前半段指针；如果面试中要求不破坏输入链表，可以在比对的同时（或比对结束后）再把 `pre` 这一段反转回原状并接回后半段。
