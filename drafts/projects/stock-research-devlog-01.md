---
title: "个人股票投研项目开发记录 01：最小功能闭环"
description: "待补充：一句话概括本篇内容。"
category: "projects"
tags: []
published: "2026-12-19"
series: "stock-research-devlog"
order: 10
---

# 最小功能闭环（Minimum Viable Product）

一句话概述：Deepseek + Claude Agent SDK + 股票信息查询工具（通过 yfinance 的免费接口查询行情 + 公司概况（get_stock_info），最新新闻（get_stock_news）） + 投研提示词

## 1. 系统架构

系统架构图：

```
                          User
                            ↕
                        CLI 命令行
                            ↕
投研 System Prompt ──→ Claude Agent SDK
                            │
        ┌───────────────────┼──────────────────┐
        ↓                   ↓                  ↓
    Agent Loop          上下文管理      Tool Dispatch
        ↕                                      │
   DeepSeek API                    ┌───────────┴───────────┐
                                   ↕                       ↕
                             get_stock_info          get_stock_news
                                   ↕                       ↕
                                   └───────────┬───────────┘
                                               ↕
                                            yfinance
                                               ↕
                                         Yahoo Finance
```

这是一个基于 Claude Agent SDK 和 DeepSeek API 构建的投研 Agent。主要分为以下 5 层：

- **用户交互层:** 用户在 cli 命令行中输入问题，并且获得 Agent 的最终回答。

- **Agent 核心层:** 以 Claude Agent SDK 为核心，结合投研场景的系统提示词，负责 Agent 执行循环、上下文管理、工具注册与调度。

- **模型层:** 通过 DeepSeek API 提供语言理解、推理决策、工具选择和回答生成能力。

- **工具层:** 封装 get_stock_info 和 get_stock_news 两个业务工具，分别负责查询股票行情及公司概况、获取最新新闻。

- **数据访问层:** 通过 yfinance 接口获得 Yahoo Finance 的数据，为上层工具提供统一的数据来源。

## 2. Agent 执行流程

流程图：

```
                     Start
                       ↓
                  User 输入问题
                       ↓
                Initialize Agent
                       ↓
        加载 System Prompt & Tool Definitions
                       ↓
          ┌─────→ 调用 DeepSeek
          │            ↓
          │     Tool Call Requested?
          │        │           │
          │       Yes          No
          │        ↓           ↓
          │   解析工具名称     生成
          │      与参数      最终回答
          │        ↓           ↓
          │   Select Tool  Display Answer
          │   ┌────┴────┐      ↓
          │   │         │     End
          │   ↓         ↓
          │ Tool 1    Tool 2
          │ Stock     Stock
          │ Info      News
          │   │         │
          │   └────┬────┘
          │        ↓
          │   Fetch via yfinance
          │        ↓
          │   Query Successful?
          │     │           │
          │    Yes          No
          │     ↓           ↓
          │ Structured    Error
          │    Data      Message
          │     └─────┬─────┘
          │           ↓
          │       更新上下文
          │           ↓
          │    Step Limit Reached?
          │       │          │
          └── No ─┘         Yes
                             ↓
                     Report Incomplete
                       Tasks & Stop
                             ↓
                            End
```

## 3. 工具设计

### 3.1 get_stock_info

- 工具描述：查询股票行情及公司概况

- 使用边界：
    - 适用：查询股票当前行情，查询公司主营业务，查询市值、PE 等基础估值指标，快速了解公司
    - 不适用：历史股价走势分析、实时交易级行情查询、最新新闻查询、深度财务分析、直接生成投资决策

- 输入：① 股票代码；② 指定市场

- 输出：股票代码，公司名称，主营业务简介，最新可用常规时段股价，货币单位，公司市值，滚动市盈率，行情时间，数据来源，数据获取事件，查询状态，异常/缺失信息

- 调用示例：get_stock_info(market: "US", symbol="NVDA")

- 实现逻辑：

    ```
    接收股票代码和指定市场
            ↓
    参数完整性校验
            ↓
    检查市场是否支持
            ↓
    检查市场与股票代码是否匹配
            ↓
    检查是否与用户确认的证券一致
            ↓
    查询缓存
        ├── 命中 → 返回缓存
        └── 未命中
              ↓
        调用 yfinance
              ↓
        核对返回的证券代码和交易所
              ↓
        数据提取、清洗与校验
              ↓
        写入缓存
              ↓
        返回结构化结果
    ```

- 异常处理：
    | 异常情况 | 处理策略 |
    | --- | --- |
    | 市场参数缺失 | 返回错误，由 Agent 补充或追问 |
    | 股票代码缺失 | 提示提供有效股票代码 |
    | 不支持的市场 | 提示当前仅支持美股 |
    | 市场与股票代码不匹配 | 提示核对市场及代码 |
    | 参数与用户确认结果不一致 | 拒绝执行，纠正调用参数 |
    | 返回的证券身份无法核实 | 丢弃结果，避免引用错误行情 |
    | 查询结果为空 | 提示核对股票代码 |
    | 部分字段缺失 | 保留有效数据，缺失字段返回 `null` |
    | 网络超时 | 返回查询失败信息 |
    | 接口限流 | 提示稍后重试 |

- 测试评估：
    | 评估指标 | 评估内容 |
    | --- | --- |
    | 查询成功率 | 能否正常获取数据 |
    | 数据准确性 | 与参考行情进行同口径对比 |
    | 字段完整率 | 目标字段是否完整 |
    | 响应延迟 | 工具执行耗时 |
    | 异常处理能力 | 是否正确处理超时和缺失数据 |
    | 缓存有效性 | 是否减少重复请求 |

- 并行调用：可以和 get_stock_news 并行执行，二者没有数据依赖关系。

- 缓存机制：任务级内存缓存
    | 配置项 | 设计方案 |
    | --- | --- |
    | 缓存方式 | Python Dictionary |
    | 缓存 Key | 工具名称 + 股票代码 |
    | 缓存 Value | 结构化查询结果 |
    | 缓存生命周期 | 单次用户问答 |
    | 缓存失效 | 本次任务结束 |
    | 查询失败 | 不缓存 |
    | 重复并发请求 | 共享同一个查询任务 |

### 3.2 get_stock_news

- 工具描述：获取最新新闻

## 4. 用例设计