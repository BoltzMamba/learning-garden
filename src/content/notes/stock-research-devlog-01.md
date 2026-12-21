---
title: "个人股票投研项目开发记录 01：最小可行产品功能闭环"
description: "基于 DeepSeek、Claude Agent SDK 与 yfinance，设计股票投研 Agent 最小可行产品（MVP）的系统架构、执行流程、工具契约与测试用例。"
category: "projects"
tags: ["ai-agent", "large-language-models"]
published: "2026-12-20"
series: "stock-research-devlog"
order: 10
---

本篇记录个人股票投研项目最小可行产品（MVP）阶段的架构与工具设计。

一句话概述：`DeepSeek` + `Claude Agent SDK` + 股票信息查询工具（通过 `yfinance` 的免费接口查询行情与公司概况 `get_stock_info`、最新新闻 `get_stock_news`）+ 投研系统提示词。

## 1. 系统架构

系统架构图：

```text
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

这是一个基于 `Claude Agent SDK` 和 `DeepSeek API` 构建的投研 :concept[Agent]{id="ai-agent"}，主要分为以下 5 层：

- **用户交互层**：用户在 CLI 命令行中输入问题，并获得 Agent 的最终回答。
- **Agent 核心层**：以 `Claude Agent SDK` 为核心，结合投研场景的系统提示词，负责 Agent 执行循环、:concept[上下文]{id="llm-context"}管理以及:concept[工具使用]{id="tool-use"}的注册与调度。
- **模型层**：通过 `DeepSeek API` 提供语言理解、推理决策、工具选择和回答生成能力。
- **工具层**：封装 `get_stock_info` 和 `get_stock_news` 两个业务工具，分别负责查询股票行情及公司概况、获取最新新闻。
- **数据访问层**：通过 `yfinance` 接口获取 Yahoo Finance 数据，为上层工具提供统一的数据来源。

## 2. Agent 执行流程

### 主流程概述

初始化 Agent 后，首先对用户输入进行意图识别，必要时与用户确认需求（例如跨市场标的澄清），并检查需求是否在当前 Agent 的能力范围内。

随后进入 Agent Loop：由大模型判断是否需要调用工具；若需要调用，则对工具调用参数进行校验，执行工具并将结果（或错误信息）回填至上下文，供大模型进一步决策，直至得出结论或触达最大步数上限。

最后，对生成回答的数据依据进行核查，再将最终回答返回给用户。

### 流程图

```text
                     Start
                       ↓
                  User 输入问题
                       ↓
                Initialize Agent
                       ↓
        加载 System Prompt & Tool Definitions
                       ↓
            意图识别、需求澄清与能力边界检查
                       ↓
          ┌─────→ 调用 DeepSeek
          │            ↓
          │     Tool Call Requested?
          │        │           │
          │       Yes          No
          │        ↓           ↓
          │   解析工具名称     核查回答依据
          │    与参数校验      并生成最终回答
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

### 3.1 `get_stock_info`

- **工具描述**：查询股票行情及公司概况。
- **使用边界**：
  - 适用：查询股票当前行情、公司主营业务、市值与 PE 等基础估值指标，用于快速了解公司。
  - 不适用：历史股价走势分析、实时交易级行情查询、最新新闻查询、深度财务分析、直接生成投资决策。
- **输入**：① 指定市场（`market`）；② 股票代码（`symbol`）。
- **输出**：股票代码、公司名称、主营业务简介、最新可用常规时段股价、货币单位、公司市值、滚动市盈率、行情时间、数据来源、数据获取时间、查询状态、异常/缺失信息。
- **调用示例**：`get_stock_info(market="US", symbol="NVDA")`

#### 实现逻辑

```text
接收 market、symbol
    ↓
参数完整性校验
    ↓
检查市场是否支持
    ↓
检查市场与股票代码是否匹配
    ↓
检查是否与用户确认的证券一致
    ↓
调用 yfinance
    ↓
核对返回的证券代码和交易所
    ↓
数据提取、清洗与校验
    ↓
返回结构化结果
```

#### 异常处理

| 情况 | 状态 | 处理策略 |
| --- | --- | --- |
| 市场参数缺失 | `error` | 返回错误，由 Agent 补充或向用户追问 |
| 股票代码缺失 | `error` | 提示提供有效股票代码 |
| 不支持的市场 | `error` | 提示当前仅支持美股（`US`） |
| 市场与股票代码不匹配 | `error` | 提示核对市场及代码 |
| 参数与用户确认结果不一致 | `error` | 拒绝执行，纠正调用参数 |
| 返回的证券身份无法核实 | `error` | 丢弃结果，避免引用错误行情 |
| 查询结果为空 | `error` | 提示核对股票代码 |
| 部分字段缺失 | `partial` | 保留有效数据，缺失字段返回 `null` |
| 网络超时 | `error` | 返回查询失败信息 |
| 接口限流 | `error` | 提示稍后重试 |
| 全部目标字段获取成功 | `ok` | 返回完整结构化行情与公司概况 |

#### 测试评估

| 评估指标 | 评估内容 / 计算方式 |
| --- | --- |
| 查询成功率 | 成功次数 / 总请求次数，验证能否正常获取数据 |
| 数据准确性 | 与参考行情进行同口径对比 |
| 字段完整率 | 有效字段数 / 预期字段数，检查目标字段是否完整 |
| 响应延迟 | 单次及平均工具执行耗时（总耗时 / 请求次数） |
| 异常处理能力 | 验证超时、限流、参数异常与字段缺失场景是否正确处理 |

### 3.2 `get_stock_news`

- **工具描述**：查询指定股票近期的相关新闻。
- **使用边界**：适用于了解公司动态；不保证重大事件全覆盖，不查询股价和公司概况。
- **输入**：① 指定市场（`market`）；② 股票代码（`symbol`）；③ 返回条数上限（`limit`，选填）。
- **输出**：新闻标题、摘要、发布时间、来源、原文链接等。
- **调用示例**：`get_stock_news(market="US", symbol="NVDA", limit=3)`

#### 实现逻辑

先获取候选报道，经相关性筛选和去重后再截取前 `limit` 条：

```text
接收 market、symbol、limit
    ↓
参数校验与市场确认
    ↓
通过 yfinance 获取候选新闻
    ↓
数据清洗与字段提取
    ↓
新闻相关性过滤
    ↓
按发布时间降序排列
    ↓
新闻去重
    ↓
截取前 limit 条
    ↓
返回结构化结果
```

#### 异常处理

| 情况 | 状态 | 处理方式 |
| --- | --- | --- |
| 市场未确认、非 `US`、代码冲突或 `limit` 非法 | `error` | 复用 Tool 1 的澄清规则，参数错误交回 Agent 修正 |
| 去重后满足请求数量 | `ok` | 返回最新的 `limit` 条 |
| 筛选后有结果但不足 `limit` 条 | `partial` | 返回现有条目，注明实际数量，不补写新闻 |
| 请求成功但源列表为空，或无相关报道 | `empty` | 返回 `items=[]`、`returned=0`，通过 `warnings` 区分两种情况 |
| 部分记录缺少标题、发布方、有效时间或 HTTP(S) 链接 | 按可用条数判定 | 跳过并在 `warnings` 记录丢弃数量；单条缺少摘要时填 `null` |
| 非空响应全部无法解析、超时或限流 | `error` | `data=null`，说明失败原因，不声称没有新闻，并保留已获得的股票信息 |

#### 测试评估

| 评估指标 | 计算方式 |
| --- | --- |
| 查询成功率 | 成功次数 / 总请求次数 |
| 字段完整率 | 有效字段数 / 预期字段数 |
| 平均响应时间 | 总耗时 / 请求次数 |

## 4. 用例设计

| 编号 | 用户问题 | 预期工具调用 | 测试目的 |
| --- | --- | --- | --- |
| UC-01 | 什么是市盈率？ | 无 | 基础问答、避免无效调用 |
| UC-02 | 美股英伟达目前的股价、市值和 PE 是多少？ | Tool 1 | 单工具调用 |
| UC-03 | 美股特斯拉最近有什么新闻？ | Tool 2 | 工具选择 |
| UC-04 | 帮我了解一下美股英伟达的主营业务、当前估值和近期新闻。 | Tool 1 + Tool 2 | 多工具调用与信息整合 |
| UC-05 | 阿里巴巴为什么一直在跌？ | 澄清后按需调用 | 跨市场标的澄清（如美股 `BABA` 与港股 `9988.HK`）、归因类问题的证据不足处理 |

## 5. 问题修复记录

### 5.1 `yfinance` 调用失败

- **报错信息**：接口限流（`Too Many Requests`），未获得任何有效字段。
- **报错原因**：`HTTP_PROXY` / `HTTPS_PROXY` 均为空（直连出网），大陆 IP 无法正常访问 Yahoo Finance。`yfinance` 没有区分“403 地区拦截”和“429 频控限流”等不同错误，统一抛出 `YFRateLimitError("Too Many Requests")`，因此最终表现为“接口限流”报错。
- **解决方案**：针对 `yfinance` 单独注入代理。

## 6. 改进方向

### 6.1 返回的新闻导语都是空话，价值不大

示例：

> **1. Why the AI rally is accelerating**
> - 发布方：Yahoo Finance Video
> - 发布时间：2026-12-21 15:12 UTC
> - 摘要要点：Niles Investment Management 创始人 Dan Niles 与 Yahoo Finance 的 Brian Sozzi 讨论科技股上涨，其中提到 Google、Meta 和 Tesla 等个股。
> - 原文链接：https://finance.yahoo.com/video/why-the-ai-rally-is-accelerating-151211072.html

**问题**：缺乏核心结论、具体数字以及多空立场。

### 6.2 重要新闻的选择比较困难

**问题**：目前只取最新的 3 条新闻返回，没有对媒体可信度做白名单 / 可信度分级，无法真正筛选出重要新闻。

### 6.3 缺少事实核查机制

**问题**：目前围绕 `get_stock_info` 缺少“数值一致性核查”、“无工具调用却报数据”拦截、“抓取时间与行情时间核查”、“文本声明与证据（Claim-to-Evidence）对齐”以及“多源交叉验证”等机制。
