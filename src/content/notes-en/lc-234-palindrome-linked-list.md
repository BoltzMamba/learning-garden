---
title: "LeetCode 234. Palindrome Linked List"
description: "Use fast and slow pointers to find the midpoint while reversing the first half in place, skip the middle node on odd lengths, and compare both halves in O(n) time and O(1) space."
translation:
  mode: auto
  sourceHash: "sha256:e22c92d6794e86b519f76cdba41c372d3bc765cb66c3c75bd916b80d293e614f"
  generatedHash: "sha256:6be1b78968f75d5208ac1cad5f49f1275b2b1de241796203418a7cf4f5060a3a"
  rulesVersion: 1
---

## Problem

Given the `head` of a singly linked list, determine whether it is a palindrome (the sequence of node values reads the same forward and backward). Return `True` if it is, or `False` otherwise.

## Approach

Use **fast and slow pointers** to locate the midpoint in a single pass while reversing the first half of the list in place as the slow pointer advances (using the same pointer-reversal technique as [[lc-206-reverse-linked-list]]), then compare both halves outward from the center:

1. Initialize `fast = head`, `slow = head`, and `pre = None`.
2. **Find the midpoint while reversing the first half**: as long as both `fast` and `fast.next` are non-null:
   - Advance `fast` by two steps: `fast = fast.next.next`.
   - Advance `slow` by one step while reversing its link: save `nxt = slow.next`, set `slow.next = pre`, then update `pre = slow` and `slow = nxt`.
3. **Handle odd vs. even lengths**:
   - If the list has **even** length, the loop ends with `fast` as `None`; `pre` points to the head of the reversed first half, and `slow` points directly to the first node of the second half.
   - If the list has **odd** length, the loop ends with `fast` at the last node (non-`None`), and `slow` at the exact middle node. Since the middle node does not affect palindrome symmetry, skip it with `slow = slow.next`.
4. **Compare both halves**: walk `pre` (the reversed first half) and `slow` (the second half) together. If `pre.val != slow.val` at any step, return `False`; if all values match, return `True`.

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
