---
title: "LeetCode 19. Remove Nth Node From End of List"
description: "Use a dummy head and two pointers separated by n steps: advance the fast pointer n steps first, then move both together so the slow pointer stops at the predecessor of the target node; O(L) time and O(1) space."
translation:
  mode: auto
  sourceHash: "sha256:83e076e572e72db2f3edccddb6571af4d43c0872a0bc0350fb4e475d01f511e5"
  generatedHash: "sha256:ced4fa9d66740d3c8613278078f608a519fa6d822a5546d66ad5c008031a5a4b"
  rulesVersion: 1
---

## Problem

Given the `head` of a linked list, remove the `n`-th node from the end of the list and return its head.

## Approach

Use **two pointers with a dummy head node (`dummy`)** to locate and delete the target node in a single pass:

1. Advance the fast pointer `fst` starting from `head` by `n` steps.
2. Create a dummy node `dummy` with `dummy.next = head`, and place the slow pointer `sec` at `dummy`. Now `fst` is `n + 1` steps ahead of `sec`.
3. While `fst` is not `None`, advance both `fst` and `sec` by one step together.
4. When `fst` reaches the end of the list (`None`), `sec` stops at the **predecessor of the `n`-th node from the end** (the `(n + 1)`-th node from the end).
5. Remove the target node with `sec.next = sec.next.next`, and return `dummy.next`.

## Code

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

## Complexity

- Time: O(L), where `L` is the length of the linked list; the fast pointer traverses the list once.
- Space: O(1), using only a constant number of pointers and a single dummy node.

## Pitfalls

- **Why use a `dummy` node**: when removing the original head node (`n == L`), `fst` becomes `None` immediately after the first `n` steps and the `while` loop does not run. With `sec` starting at `dummy`, `sec.next = sec.next.next` handles deleting the head uniformly without a special case.
- **Stopping at the predecessor**: deleting a node in a singly linked list requires updating the previous node's `next` pointer, so starting `sec` at `dummy` (rather than `head`) puts it one extra step behind `fst`.
