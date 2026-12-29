---
title: "LeetCode 48. Rotate Image"
description: "Transpose the matrix in place along the main diagonal, then reverse each row horizontally to achieve a 90-degree clockwise rotation in O(n²) time and O(1) space."
translation:
  mode: auto
  sourceHash: "sha256:5edd0913ecbc9e020c2107bc6770b5c43f24413d9ade85aff1cff1f122d33c06"
  generatedHash: "sha256:088f93315b591acbc6cd4a7f9f7986dd222acd619e2343f8ad61f8e0ce5eb77f"
  rulesVersion: 1
---

## Problem

You are given an `n × n` 2D `matrix` representing an image. Rotate the image by 90 degrees clockwise **in place** (modify the input 2D matrix directly without allocating another 2D matrix).

## Approach

Compare the matrix before and after a 90-degree clockwise rotation:

$$
A=
\begin{bmatrix}
1 & 2 & 3 \\
4 & 5 & 6 \\
7 & 8 & 9
\end{bmatrix}
$$

$$
A' =
\begin{bmatrix}
7 & 4 & 1 \\
8 & 5 & 2 \\
9 & 6 & 3
\end{bmatrix}
$$

This is essentially swapping rows and columns while reading each column in reverse order: column `j` of the original matrix read from bottom to top becomes row `j` of the rotated matrix.

Without the in-place constraint, you could allocate a new matrix and read each column backward. To do it **in place**, decompose the rotation into two equivalent steps:

1. **Transpose along the main diagonal**: swap `matrix[i][j]` with `matrix[j][i]` (iterate only `j > i` so each pair is swapped once).
2. **Reverse each row horizontally**: call `reverse()` on every row to complete the 90-degree clockwise rotation.

## Code

```python
class Solution:
    def rotate(self, matrix: list[list[int]]) -> None:
        """
        Do not return anything, modify matrix in-place instead.
        """
        n = len(matrix)
        for i in range(n):
            for j in range(i+1,n):
                matrix[i][j], matrix[j][i] = matrix[j][i], matrix[i][j]
        for i in range(n):
            matrix[i].reverse()
```

## Complexity

- Time: O(n²), visiting each element once during transposition and once during row reversal.
- Space: O(1), all swaps are performed in place.
