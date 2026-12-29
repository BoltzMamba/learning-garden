---
title: "力扣 48. 旋转图像"
description: "先沿主对角线原地转置矩阵，再逐行水平翻转，等价于顺时针旋转 90 度，时间 O(n²)、空间 O(1)。"
category: "practice"
tags: ["in-place-modification"]
published: "2026-12-29"
problem:
  platform: leetcode
  number: 48
  url: "https://leetcode.cn/problems/rotate-image/"
  difficulty: medium
  exam: false
related: []
---

## 题意

给定一个 `n × n` 的二维矩阵 `matrix` 表示一个图像，请将图像**原地**顺时针旋转 90 度（直接修改输入的二维矩阵，不能使用另一个矩阵）。

## 思路

观察矩阵顺时针旋转 90 度前后的变化：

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

本质上是「行列交换，且每一列倒序读入新行」：原矩阵的第 `j` 列从下到上变成了新矩阵的第 `j` 行。

如果不要求原地修改，直接开新矩阵按列倒着读取即可；为了**原地**完成，可以拆成两步等价变换：

1. **沿主对角线转置**：交换 `matrix[i][j]` 与 `matrix[j][i]`（内层只遍历 `j > i`，避免重复交换还原）。
2. **水平翻转每一行**：对每一行调用 `reverse()`，即可得到顺时针旋转 90 度的结果。

## 代码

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

## 复杂度

- 时间：O(n²)，转置和逐行翻转各访问矩阵元素一次。
- 空间：O(1)，全程原地交换。
