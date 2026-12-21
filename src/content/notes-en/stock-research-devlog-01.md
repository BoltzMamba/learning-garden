---
title: "Personal Stock Research Project Devlog 01: MVP Functional Loop"
description: "System architecture, execution flow, tool contracts, and test cases for the MVP of a personal stock research agent built with DeepSeek, Claude Agent SDK, and yfinance."
translation:
  mode: auto
  sourceHash: "sha256:f229efcca4ac779234bab62b51a6602440a83b7159e82c3799c36c166529ebd0"
  generatedHash: "sha256:211dc0bcb518657b37b392f014f9a9c8b242ca7d50ba65c001db4e37060f9240"
  rulesVersion: 1
---

This note documents the architecture and tool design for the Minimum Viable Product (MVP) stage of my personal stock investment research project.

One-line summary: `DeepSeek` + `Claude Agent SDK` + stock information query tools (fetching market quotes and company profiles via `get_stock_info` and recent news via `get_stock_news` through the free `yfinance` interface) + investment research system prompt.

## 1. System Architecture

System architecture diagram:

```text
                          User
                            ↕
                           CLI
                            ↕
Research System Prompt ─→ Claude Agent SDK
                            │
        ┌───────────────────┼──────────────────┐
        ↓                   ↓                  ↓
    Agent Loop      Context Management   Tool Dispatch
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

This is a stock research :concept[agent]{id="ai-agent"} built on `Claude Agent SDK` and the `DeepSeek API`, organized into five layers:

- **User interaction layer**: The user enters questions in the CLI and receives the agent's final response.
- **Agent core layer**: Built around `Claude Agent SDK` and a domain-specific investment research system prompt, handling the agent execution loop, :concept[context]{id="llm-context"} management, and registration and dispatch for :concept[tool use]{id="tool-use"}.
- **Model layer**: Uses the `DeepSeek API` for language understanding, reasoning, tool selection, and response generation.
- **Tool layer**: Wraps two domain tools, `get_stock_info` and `get_stock_news`, to retrieve market quotes with company profiles and recent news respectively.
- **Data access layer**: Fetches data from Yahoo Finance via `yfinance`, providing a unified data source for upper-layer tools.

## 2. Agent Execution Flow

### Main Flow Overview

After initializing the agent, it first identifies the user's intent, confirms requirements with the user when needed (such as clarifying a cross-listed ticker's market), and checks whether the request falls within the agent's current capabilities.

It then enters the Agent Loop: the LLM decides whether a tool call is needed. If so, the tool arguments are validated, the tool is executed, and the result (or error message) is fed back into the context for the next LLM decision until a conclusion is reached or the step limit is hit.

Finally, the agent verifies the data basis of its generated response before returning the final answer to the user.

### Flowchart

```text
                     Start
                       ↓
               User Enters Query
                       ↓
                Initialize Agent
                       ↓
        Load System Prompt & Tool Definitions
                       ↓
   Intent Recognition, Clarification & Scope Check
                       ↓
          ┌─────→ Call DeepSeek
          │            ↓
          │     Tool Call Requested?
          │        │           │
          │       Yes          No
          │        ↓           ↓
          │    Parse Tool    Verify Evidence
          │    & Validate    & Generate Final
          │     Arguments        Answer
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
          │     Update Context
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

## 3. Tool Design

### 3.1 `get_stock_info`

- **Description**: Query stock quotes and company profile.
- **Scope and boundaries**:
  - Suitable for: querying current stock quotes, core business overview, and basic valuation metrics such as market cap and P/E ratio for a quick company overview.
  - Not suitable for: historical price trend analysis, real-time trading-grade quotes, latest news lookup, deep financial statement analysis, or directly generating investment decisions.
- **Inputs**: (1) target market (`market`); (2) stock ticker (`symbol`).
- **Outputs**: ticker symbol, company name, core business summary, latest available regular-session share price, currency, market capitalization, trailing P/E ratio, quote timestamp, data source, data retrieval timestamp, query status, and error/missing-field information.
- **Example call**: `get_stock_info(market="US", symbol="NVDA")`

#### Implementation Logic

```text
Receive market, symbol
    ↓
Validate parameter completeness
    ↓
Check whether market is supported
    ↓
Check whether market matches ticker symbol
    ↓
Check consistency with user-confirmed security
    ↓
Call yfinance
    ↓
Verify returned ticker symbol and exchange
    ↓
Extract, clean, and validate data
    ↓
Return structured result
```

#### Error Handling

| Case | Status | Handling Strategy |
| --- | --- | --- |
| Missing market parameter | `error` | Return an error for the agent to fill in or ask the user |
| Missing ticker symbol | `error` | Prompt for a valid stock ticker |
| Unsupported market | `error` | Inform that only US stocks (`US`) are currently supported |
| Market and ticker mismatch | `error` | Prompt to verify the market and ticker symbol |
| Parameters conflict with user confirmation | `error` | Reject execution and correct the call arguments |
| Returned security identity cannot be verified | `error` | Discard the result to avoid citing the wrong quote |
| Empty query result | `error` | Prompt to double-check the ticker symbol |
| Partial missing fields | `partial` | Keep valid data and return `null` for missing fields |
| Network timeout | `error` | Return a query failure message |
| Rate limited | `error` | Prompt to retry later |
| All target fields retrieved | `ok` | Return complete structured quote and company profile |

#### Testing and Evaluation

| Metric | Evaluation Criteria / Formula |
| --- | --- |
| Query success rate | Successful calls / total requests; verifies reliable data retrieval |
| Data accuracy | Compare against reference quotes under the same definition |
| Field completeness rate | Valid fields / expected fields; checks whether target fields are complete |
| Response latency | Per-call and average tool execution time (total time / requests) |
| Error-handling robustness | Verify proper handling of timeouts, rate limits, invalid inputs, and missing fields |

### 3.2 `get_stock_news`

- **Description**: Query recent news related to a specified stock.
- **Scope and boundaries**: Suitable for tracking company developments; does not guarantee full coverage of major events, and does not query stock prices or company profiles.
- **Inputs**: (1) target market (`market`); (2) stock ticker (`symbol`); (3) maximum number of items to return (`limit`, optional).
- **Outputs**: news title, summary, publication time, publisher/source, original URL, etc.
- **Example call**: `get_stock_news(market="US", symbol="NVDA", limit=3)`

#### Implementation Logic

Fetch candidate articles first, then filter for relevance and deduplicate before slicing the top `limit` items:

```text
Receive market, symbol, limit
    ↓
Validate parameters and confirm market
    ↓
Fetch candidate news via yfinance
    ↓
Clean data and extract fields
    ↓
Filter for relevance
    ↓
Sort by publication time descending
    ↓
Deduplicate news items
    ↓
Take top limit items
    ↓
Return structured result
```

#### Error Handling

| Case | Status | Handling Strategy |
| --- | --- | --- |
| Unconfirmed market, non-`US` market, symbol conflict, or invalid `limit` | `error` | Reuse Tool 1's clarification rules; return argument errors to the agent for correction |
| Deduplicated results meet requested count | `ok` | Return the latest `limit` items |
| Filtered results exist but fewer than `limit` | `partial` | Return available items, note actual count, and do not fabricate news |
| Request succeeded, but source list is empty or no relevant articles found | `empty` | Return `items=[]`, `returned=0`, and distinguish the two cases via `warnings` |
| Some records lack title, publisher, valid timestamp, or HTTP(S) link | Determined by usable count | Skip invalid records and log dropped count in `warnings`; set missing summary to `null` |
| Non-empty response completely unparseable, timed out, or rate limited | `error` | Return `data=null`, explain the failure without claiming there is no news, and preserve previously retrieved stock info |

#### Testing and Evaluation

| Metric | Formula |
| --- | --- |
| Query success rate | Successful calls / total requests |
| Field completeness rate | Valid fields / expected fields |
| Average response time | Total time / requests |

## 4. Test Case Design

| ID | User Query | Expected Tool Call | Test Purpose |
| --- | --- | --- | --- |
| UC-01 | What is the P/E ratio? | None | Basic Q&A; avoid unnecessary tool calls |
| UC-02 | What are NVIDIA's current US stock price, market cap, and P/E ratio? | Tool 1 | Single-tool invocation |
| UC-03 | What is the latest news on Tesla (US stock)? | Tool 2 | Tool selection |
| UC-04 | Give me an overview of US-listed NVIDIA's core business, current valuation, and recent news. | Tool 1 + Tool 2 | Multi-tool invocation and synthesis |
| UC-05 | Why does Alibaba's stock keep falling? | Clarify, then call as needed | Cross-market ticker clarification (e.g., US `BABA` vs. HK `9988.HK`) and handling insufficient evidence for attribution questions |

## 5. Issue Resolution Log

### 5.1 `yfinance` Call Failure

- **Error message**: Rate limited (`Too Many Requests`), with no valid fields returned.
- **Root cause**: Both `HTTP_PROXY` and `HTTPS_PROXY` were empty (direct outbound connection), and mainland China IPs cannot access Yahoo Finance reliably. `yfinance` does not distinguish between errors such as a 403 regional block and a 429 rate limit, raising `YFRateLimitError("Too Many Requests")` for all of them, which surfaced as a rate-limit error.
- **Resolution**: Inject a proxy specifically for `yfinance`.

## 6. Areas for Improvement

### 6.1 Returned News Summaries Are Generic and Low-Value

Example:

> **1. Why the AI rally is accelerating**
> - Publisher: Yahoo Finance Video
> - Published: 2026-12-21 15:12 UTC
> - Summary: Dan Niles, founder of Niles Investment Management, discusses the tech stock rally with Yahoo Finance's Brian Sozzi, mentioning stocks including Google, Meta, and Tesla.
> - Original link: https://finance.yahoo.com/video/why-the-ai-rally-is-accelerating-151211072.html

**Issue**: Lacks core takeaways, concrete figures, and a clear bullish/bearish stance.

### 6.2 Difficulty Selecting High-Signal News

**Issue**: Currently only the latest 3 news items are returned, without a media allowlist or source credibility tiering, making it difficult to surface genuinely important news.

### 6.3 Lack of Fact-Checking Mechanisms

**Issue**: Around `get_stock_info`, there is currently no numerical consistency check, interception of data reported without a tool call, verification between fetch time and quote timestamp, claim-to-evidence alignment, or multi-source cross-validation.
