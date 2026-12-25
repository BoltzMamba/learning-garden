---
title: "LeetCode 438. Find All Anagrams in a String"
description: "Count letter frequencies in length-26 arrays with a fixed-size sliding window of length len(p) and compare the frequency arrays at each step; O(26 · n_s) time and O(1) space."
translation:
  mode: auto
  sourceHash: "sha256:6e9e6032eaf0b24d234082b426ea106fd88bb9b545a492bc02f41690dd705e88"
  generatedHash: "sha256:986f59568d9ea91747db5d215a3b18dde84cf05a9eb77dae915a8c8bd8f531cf"
  rulesVersion: 1
---

## Problem

Given two strings `s` and `p` consisting only of lowercase English letters, find all start indices of `p`'s anagrams in `s`.

## Approach

First count the frequency of each letter in `p`, then slide a fixed-size window of length `len(p)` across `s`. Each time the window shifts right by one position, increment the count of the entering character and decrement the count of the leaving character.

Because the strings contain only lowercase English letters, we can replace hash maps with length-26 arrays, mapping each letter to `0..25` via `ord(c) - ord('a')`, and check whether the current window is an anagram by comparing the two arrays directly.

## Code

```python
class Solution:
    def findAnagrams(self, s: str, p: str) -> list[int]:
        n_p = len(p)
        n_s = len(s)
        if n_p > n_s:
            return []
        ret = []
        d_p = [0] * 26
        for i in range(n_p):
            ch = ord(p[i]) - ord('a')
            d_p[ch] += 1

        d_s = [0] * 26
        for r in range(n_p):
            ch = ord(s[r]) - ord('a')
            d_s[ch] += 1

        for l in range(n_s - n_p):
            r = l + n_p
            if d_s == d_p:
                ret.append(l)
            d_s[ord(s[r]) - ord('a')] += 1
            d_s[ord(s[l]) - ord('a')] -= 1

        if d_s == d_p:
            ret.append(n_s - n_p)

        return ret
```

## Complexity

- Time: O(26 · n_s + n_p), comparing two length-26 arrays at each window position.
- Space: O(1), using only two fixed-size arrays of length 26 (excluding the output list).

## Further Optimization

- **Track the mismatch count `diff` to avoid 26-element comparisons**: keep a single difference array `cnt` (window frequency minus `p`'s frequency per letter) and a counter `diff` of how many letters have `cnt[c] != 0`. Each slide updates only the entering and leaving characters in `cnt` and adjusts `diff` in O(1), checking `diff == 0` without the 26x constant factor.
