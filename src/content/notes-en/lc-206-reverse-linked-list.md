---
title: "LeetCode 206. Reverse Linked List"
description: "Reverse node pointers iteratively with three pointers, clearing the original head's next pointer first to avoid a cycle; O(n) time and O(1) space."
translation:
  mode: auto
  sourceHash: "sha256:4c556f4e29574b928819c5795f1b5214778b3b7b2a1e006f35848bd381a089a6"
  generatedHash: "sha256:46882f59e6a0fdb8f5d6f3c35393e0035c6eba6c535f6c2e58667632c82a0c12"
  rulesVersion: 1
---

## Problem

Given the `head` of a singly linked list, reverse the list and return the reversed list's head.

## Approach

Use an iterative approach to flip each node's `next` pointer one by one:

1. If the list is empty, return `None`.
2. Set `cur = head` and `nxt1 = cur.next`, and clear `cur.next = None` first (otherwise the original head and second node would point to each other and form a cycle).
3. While `nxt1` is not `None`, save the rest of the list with `nxt2 = nxt1.next`, reverse the link with `nxt1.next = cur`, and advance both `cur` and `nxt1` by one step.
4. When the loop ends, `cur` points to the original tail, which is the new head.

## Code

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

## Complexity

- Time: O(n), visiting each node once.
- Space: O(1), using only a constant number of pointer variables.

## Further Optimization

- **Cleaner boundary handling**: initialize `prev = None` and `cur = head` and loop `while cur:`, which handles empty lists and clearing the original head's `next` pointer automatically without a separate `if not head` check.
- **Recursive approach (to try later)**: recursively reverse the sublist starting at `head.next`, then attach `head` to the tail via `head.next.next = head` and `head.next = None`; O(n) time and O(n) recursion stack space.
