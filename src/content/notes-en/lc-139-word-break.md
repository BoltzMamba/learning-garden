---
title: "LeetCode 139. Word Break"
description: "Partition DP: dp[i] indicates whether the first i characters can be formed from the dictionary; try every split point j with a hash set lookup, in O(n³) time and O(n + Σ|w|) space."
translation:
  mode: auto
  sourceHash: "sha256:2162891fd90ba7d56f43d9b5d83c7909b7f078a67dc10875698b765940b1024c"
  generatedHash: "sha256:ae0218e6ac69071f296d3bc8889d67393247da4da9a6ac27e397e7c0288fabcc"
  rulesVersion: 1
---

## Problem

Given a string `s` and a list of strings `wordDict`, return whether `s` can be segmented into a sequence of one or more dictionary words (words may be reused and not all words need to be used).

## Approach

Think of it from a knapsack / partitioning perspective: **assuming the first `i` characters are already formed, which word was placed last, and can the remaining prefix before it also be formed?**

- 0-1 knapsack: each item can be used at most once.
- Unbounded knapsack: each item can be used unlimited times. Since words can be reused and order matters, this problem is an **unbounded knapsack (permutations) / partition DP**.

Let `dp[i]` denote whether the prefix `s[:i]` can be segmented using `wordDict`, with `dp[0] = True`. For each position `i`, iterate over split points `j` (`0 <= j < i`): if `dp[j]` is true and `s[j:i]` is in the dictionary, set `dp[i] = True` and `break`. Convert `wordDict` to a `set` beforehand for fast lookup.

## Code

```python
class Solution:
    def wordBreak(self, s: str, wordDict: list[str]) -> bool:
        wd = set(wordDict)  # speed up lookups
        n = len(s)
        dp = [False] * (n + 1)
        dp[0] = True
        for i in range(1, n + 1):
            for j in range(i):
                if dp[j] and s[j:i] in wd:
                    dp[i] = True
                    break
        return dp[n]
```

## Complexity

- Time: O(n³) in the worst case (O(n²) transitions across the nested loops, with each slice `s[j:i]` and hash lookup taking up to O(n)).
- Space: O(n + Σ|w|), for the `dp` array and the dictionary set `wd`.

## Further Optimization

- **Prune by maximum word length**: let `max_len` be the length of the longest word in `wordDict`; the inner loop only needs to check `j` in `[max(0, i - max_len), i - 1]` (scanning backward often hits shorter words sooner), reducing time to O(n · L²) where `L = max_len`.
- **Trie**: build a Trie from `wordDict` and walk forward from each position where `dp[j] == True`, avoiding repeated substring slicing and hashing.
