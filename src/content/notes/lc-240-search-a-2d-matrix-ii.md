---
title: "力扣 240. 搜索二维矩阵 II"
description: "利用行列均升序的性质，从右上角出发按比较结果每次排除一行或一列，时间 O(m + n)、空间 O(1)。"
category: "practice"
tags: ["algorithms"]
published: "2026-12-29"
problem:
  platform: leetcode
  number: 240
  url: "https://leetcode.cn/problems/search-a-2d-matrix-ii/"
  difficulty: medium
  exam: false
related: []
---

## 题意

编写一个高效的算法来搜索 `m × n` 矩阵 `matrix` 中的目标值 `target`。矩阵具有以下特性：

- 每行的元素从左到右升序排列。
- 每列的元素从上到下升序排列。

## 思路

因为矩阵每行递增、每列递增，**右上角元素**（`matrix[0][n - 1]`）具有天然的单调分界性质：它是当前行的最大值、当前列的最小值。

- **写法一（按列从右往左剪枝扫描）**：从最右列开始看首行元素，若 `matrix[0][i] > target` 说明整列都大于 `target` 直接跳过；否则顺着该列向下找，遇到大于 `target` 的元素即可 `break` 提前结束该列。
- **写法二（从右上角出发的 Z 字形查找）**：维护坐标 `(i, j)` 初始化为 `(0, n - 1)`：
  - 若 `matrix[i][j] < target`：当前行左侧元素都更小，整行不可能包含 `target`，`i += 1` 向下移一行；
  - 若 `matrix[i][j] > target`：当前列下方元素都更大，整列不可能包含 `target`，`j -= 1` 向左移一列；
  - 若相等则返回 `True`；越界则返回 `False`。

## 代码

写法一（按列剪枝扫描）：

```python
class Solution:
    def searchMatrix(self, matrix: List[List[int]], target: int) -> bool:
        if matrix is None:
            return False

        # matrix = [m]*[n]
        m = len(matrix) # 行
        n = len(matrix[0]) # 列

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

写法二（右上角 Z 字形查找，最优）：

```python
class Solution:
    def searchMatrix(self, matrix: List[List[int]], target: int) -> bool:
        if matrix is None:
            return False

        # matrix = [m]*[n]
        m = len(matrix) # 行
        n = len(matrix[0]) # 列
        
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

## 复杂度

- **写法一**：最坏时间 O(m · n)，空间 O(1)。
- **写法二**：时间 O(m + n)（每次迭代 `i` 增加 1 或 `j` 减少 1，最多走 `m + n` 步），空间 O(1)。
