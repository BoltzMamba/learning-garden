---
title: "LeetCode 234. Palindrome Linked List"
description: "Use fast and slow pointers to find the midpoint while reversing the first half in place, skip the middle node on odd lengths, and compare both halves in O(n) time and O(1) space."
translation:
  mode: auto
  sourceHash: "sha256:8e37ba2a995dc8e0e015463f4b9fbf9583e546045a48349d6422fb49e09d5d76"
  generatedHash: "sha256:02cb09a467b780eea2b84b0c071797b7d4557a43a7664eac7a80ac4dc5908e52"
  rulesVersion: 1
---

## Problem

Given the `head` of a singly linked list, determine whether it is a palindrome (the sequence of node values reads the same forward and backward). Return `True` if it is, or `False` otherwise.

## Approach

Use **fast and slow pointers** to locate the midpoint in a single pass while reversing the first half of the list in place as the slow pointer advances (using the same pointer-reversal technique as [[lc-206-reverse-linked-list]]), then compare both halves outward from the center.

Honestly, this approach is not any simpler than just recording the node values in an array.

## Code

```python
class Solution:
    def isPalindrome(self, head: Optional[ListNode]) -> bool:
        fast = head
        slow = head
        pre = None

        # Find the midpoint while reversing the first half
        while fast and fast.next:
            fast = fast.next.next

            nxt = slow.next
            slow.next = pre
            pre = slow
            slow = nxt

        # Odd length: skip the middle node
        if fast:
            slow = slow.next

        # Compare both halves
        while pre and slow:
            if pre.val != slow.val:
                return False
            pre = pre.next
            slow = slow.next

        return True
```

## Complexity

- Time: O(n) — the fast/slow traversal and the half-list comparison each visit nodes a constant number of times.
- Space: O(1) — only a constant number of pointer variables (`fast`, `slow`, `pre`, `nxt`) are used, meeting the follow-up constraint.

## Pitfalls

- **Advance `fast` before mutating `slow.next`**: inside the loop, `fast = fast.next.next` must run before `slow.next = pre`. On the first iteration, `fast` and `slow` both point to `head`, so mutating `slow.next` first would corrupt `fast.next`.
- **Skipping the middle node on odd lengths**: check `if fast:` (not `if fast.next:`), because for even lengths the loop exits with `fast is None`, while for odd lengths `fast` stops on the last node.
- **Preserving the original list**: this approach mutates the first half's pointers in place. If an interview requires leaving the input list intact, reverse the `pre` half back and reconnect it to the second half during or after comparison.
