---
title: "LeetCode 240. Search a 2D Matrix II"
description: "Exploit row-wise and column-wise sorted order by starting from the top-right corner and eliminating one row or column per step; O(m + n) time and O(1) space."
translation:
  mode: auto
  sourceHash: "sha256:3925796ed9c534d59784311abfc51f16ee378ce9d42dc47d891cb2f529ebe1fd"
  generatedHash: "sha256:a1ea6cdc4784a04e417ecd0676e42003d6276e89e19482202ac7997b9b7c5b12"
  rulesVersion: 1
---

## Problem

Write an efficient algorithm that searches for a value `target` in an `m × n` integer matrix `matrix`. This matrix has the following properties:

- Integers in each row are sorted in ascending order from left to right.
- Integers in each column are sorted in ascending order from top to bottom.

## Approach

Because every row and every column is sorted in ascending order, the **top-right element** (`matrix[0][n - 1]`) acts as a natural monotone pivot: it is the largest value in its row and the smallest value in its column.

- **Approach 1 (right-to-left column scan with pruning)**: inspect the top row from right to left. If `matrix[0][i] > target`, the entire column is greater than `target` and can be skipped; otherwise scan down that column and `break` as soon as a value exceeds `target`.
- **Approach 2 (staircase search from the top-right corner)**: maintain coordinates `(i, j)` starting at `(0, n - 1)`:
  - If `matrix[i][j] < target`: every element to the left in row `i` is even smaller, so eliminate row `i` with `i += 1`.
  - If `matrix[i][j] > target`: every element below in column `j` is even larger, so eliminate column `j` with `j -= 1`.
  - If equal, return `True`; if out of bounds, return `False`.

## Code

Approach 1 (column scan with pruning):

```python
class Solution:
    def searchMatrix(self, matrix: List[List[int]], target: int) -> bool:
        if matrix is None:
            return False

        # matrix = [m]*[n]
        m = len(matrix) # rows
        n = len(matrix[0]) # cols

        for i in range(n-1,-1,-1):
            if matrix[0][i] > target:
                continue
            elif matrix[0][i] < target:
                for j in range(1,m):
                    if matrix[j][i] < target:
                        continue
                    elif matrix[j][i] == target:
                        return True
                    else:
                        break
            else:
                return True

        return False
```

Approach 2 (staircase search from top-right, optimal):

```python
class Solution:
    def searchMatrix(self, matrix: List[List[int]], target: int) -> bool:
        if matrix is None:
            return False

        # matrix = [m]*[n]
        m = len(matrix) # rows
        n = len(matrix[0]) # cols

        i = 0
        j = n-1
        while i < m and j >= 0:
            if matrix[i][j] < target:
                i += 1
            elif matrix[i][j] > target:
                j -= 1
            else:
                return True

        return False
```

## Complexity

- **Approach 1**: O(m · n) worst-case time, O(1) space.
- **Approach 2**: O(m + n) time (each iteration increments `i` or decrements `j`, taking at most `m + n` steps), O(1) space.
