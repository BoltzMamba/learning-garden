---
title: "LeetCode 206. Reverse Linked List"
description: "Reverse node pointers iteratively with three pointers, clearing the original head's next pointer first to avoid a cycle; O(n) time and O(1) space."
translation:
  mode: auto
  sourceHash: "sha256:4529a049851c81ec73be96545b746aa7d9a4564d68215279c74b668d2f246449"
  generatedHash: "sha256:faef602ee515e5bdeff46531c19b62afad8b225d9db642322386da34da733aad"
  rulesVersion: 1
---

## Problem

Given the `head` of a singly linked list, reverse the list and return the reversed list's head.

## Approach

Iterative approach — flip each node's `next` pointer one by one:

1. If the list is empty, return `None`.
2. Set `cur = head` and `nxt1 = cur.next`, and clear `cur.next = None` first (otherwise the original head and second node would point to each other and form a cycle).
3. While `nxt1` is not `None`, save the rest of the list with `nxt2 = nxt1.next`, reverse the link with `nxt1.next = cur`, and advance both `cur` and `nxt1` by one step.
4. When the loop ends, `cur` points to the original tail, which is the new head.

Recursive approach:

The idea is to use recursion to traverse to the end of the linked list first, and then reverse the links between nodes layer by layer while unwinding the recursion.
1. Starting from the head node, pass the current node `cur` as the input to the recursive function.
2. When `cur.next == None`, we have reached the original tail node; record it as the new reversed head `new_head` and begin unwinding the recursion.
3. Each recursive frame receives the node `pre` returned by the next level, which is the node immediately after `cur` in the original list. Reverse the link between the two nodes via `pre.next = cur`, then return `cur` for the previous frame to continue reversing.
4. After all recursive calls finish, set the original head's `next` to `None` to break the original link.
5. Finally, return the recorded `new_head` to complete the reversal of the entire linked list.

## Code

Iterative:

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

Recursive:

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

Optimized recursive approach:

```python
class Solution:
    def reverseList(self, head: ListNode | None) -> ListNode | None:
        if head is None or head.next is None:
            return head

        new_head = self.reverseList(head.next)

        head.next.next = head
        head.next = None

        return new_head
```

## Complexity

- Time: O(n), visiting each node once.
- Space: O(1), using only a constant number of pointer variables.

## Further Optimization

- **Cleaner boundary handling**: initialize `prev = None` and `cur = head` and loop `while cur:`, which handles empty lists and clearing the original head's `next` pointer automatically without a separate `if not head` check.
- **Recursive approach (to try later)**: recursively reverse the sublist starting at `head.next`, then attach `head` to the tail via `head.next.next = head` and `head.next = None`; O(n) time and O(n) recursion stack space.
