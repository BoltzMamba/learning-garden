---
title: "Personal Stock Research Project Devlog 02: Autonomous Search Evaluation and Agent Harness Design"
description: "Benchmarking 6 strong models against the in-house MVP on a single-week NVDA news task, dissecting gaps in retrieval, verification, and traceability, and distilling a 6-step research workflow with regression cases."
translation:
  mode: auto
  sourceHash: "sha256:401e067f3df0bf2be9259ecc14e5fcfd3cc0932edf8fa5db5df074fba1bad3fa"
  generatedHash: "sha256:0e093063b18b5d40549386e01196d910bc56df402562a7d1a2fd2040379adbf8"
  rulesVersion: 1
---

The previous MVP stage implemented latest quotes, company profiles, and recent news lookup. This stage expands the :concept[Agent]{id="ai-agent"} capability, focusing on **incomplete recall of material news and the lack of primary-source verification**.

> **Key takeaways**:
> - **Current bottleneck**: the previous MVP relied solely on `yfinance` for news, severely limiting both time coverage and source breadth.
> - **Benchmark findings**: testing 6 strong models on the same single-week NVDA research task showed that the real differentiator is not "whether a model can search," but **multi-angle coverage to avoid blind spots (including browsing official newsrooms by date)**, **following transaction relationships to primary or counterparty filings**, and **traceability that separates finding a link, reading the body, and supporting a claim**.
> - **Stage output**: a distilled 6-step news research workflow and two real regression cases (the South Korea chip partnership and the Anthropic S-1/A subscription terms) as acceptance criteria for engineering implementation in devlog 03.

## 1. Optimization Goals

A news retrieval tool ultimately needs to answer two questions:
- What happened recently that is worth knowing?
- Does any of it change how I view this company?

Before filtering news, we first need to make sure the agent brings the news we actually care about into the candidate pool.

## 2. Capability Levels of News Research

| Step | Research Stage | Core Question |
| :--- | :--- | :--- |
| 1 | Information Retrieval (Search) | Where to look? What to search? |
| 2 | Information Selection (Selection) | What is credible? What is material? |
| 3 | Information Verification (Verification) | Is the report true? Where is the evidence? |
| 4 | Information Analysis (Analysis) | Why does it matter? What is the impact? |

## 3. Agentic Search

The current MVP relies solely on `yfinance` to determine the scope of retrieved news, which cannot ensure that relevant news enters the candidate pool.

Core problems to solve when building autonomous search for a financial agent:

| Research Area | Core Question |
|---|---|
| Search tools | What tools does the agent use to fetch information from the web? |
| Query planning | How does the agent translate a user question into search queries? |
| Search scope | How does the agent decide which companies, industries, and events to search? |
| Adaptive retrieval | How does the agent decide its next search based on what it has already found? |
| :concept[Context]{id="llm-context"} management | How does the agent handle large volumes of web pages and news articles? |
| Stopping criteria | How does the agent know it has gathered enough information? |

### Competitive Benchmark

```text
Step 1: Multiple strong models complete the same task independently
        ↓
Step 2: Manual review to establish an ideal reference answer
        ↓
Step 3: Analyze why the MVP falls short of the ideal result
```

> Run IDs follow local experiment logs (6 representative runs plus the 03 control group selected from all trials).

| ID | Agent | Model | Role |
| :--- | :--- | :--- | :--- |
| 01 | Antigravity | Gemini Carbon | Experiment |
| 02 | Codex | GPT-6.3 Astra | Experiment |
| 03 | In-house MVP (yfinance) | — | Control |
| 04 | Perplexity | Unspecified | Experiment |
| 05 | Antigravity | Claude Opus 5.5 | Experiment |
| 06 | ChatGPT | GPT-6.3 Astra | Experiment |
| 10 | Claude Code | DeepSeek V4.1 Flash | Experiment |

Research prompt: I am a medium-to-long-term investor. Please autonomously search the web for material, publicly released news between 2026/11/8 UTC-8 and 2026/11/14 UTC-8 that has a substantive impact on US-listed Nvidia (NVDA). Explain what happened, why it matters, and what remains unconfirmed, with verifiable original links. Do not pad the list.

#### Horizontal Overview

| ID | Setup | Candidates / Kept | Key Strengths | Main Gaps |
| :--- | :--- | :--- | :--- | :--- |
| 01 | Antigravity + Gemini Carbon | 68 → 4 groups | Batch-resolved redirect URLs, verified HTTP status, and re-checked citation boundaries after drafting | Focused heavily on already-discovered headline stories, prone to missing non-trending announcements |
| 02 | Codex + GPT-6.3 Astra | 80 → 2 groups | Logged call parameters and upstream lead IDs throughout; strongest traceability chain | Narrow event coverage, concentrated on governance and export controls |
| 03 | In-house MVP (Control) | 3 (all out of window) | Honestly identified data-source date limits instead of treating zero hits as zero events | Relied solely on `yfinance`, unable to cover the target historical week |
| 04 | Perplexity Computer | 32 → 5 groups | Searched separately by investment dimension and deliberately dropped trending keywords to check business updates | Lacked the full 8-K main filing and original broker research reports |
| 05 | Antigravity + Claude Opus 5.5 | 46 → 4 groups | Used Wikipedia references to trace primary reporting and queried market data APIs to recompute weekly price changes | Coverage gaps in product, customer, supply chain, and analyst developments |
| 06 | ChatGPT (Work Mode) | 148 → 3 groups | Paged through the official newsroom archive by date (uncovering the South Korea partnership) and fetched Singapore regulator primary text | High candidate noise; no local raw backend logs |
| 10 | Claude Code + DeepSeek V4.1 Flash | 66 → 8 groups | Followed the transaction to counterparty Anthropic's SEC S-1/A to verify subscription terms; separated download vs. decoding diagnostics | Missed the standalone South Korea partnership announcement |

> Full step-by-step breakdowns of all 6 experimental runs are kept below and collapsed by default for faster reading; expand any run to inspect its search strategy and execution details.

<details>
<summary>Expand: 01 Antigravity + Gemini Carbon Full Breakdown</summary>

#### Overall Flow

```text
Receive user task and formulate search plan
        ↓
Round 1: Broad search to discover major events
        ↓
Round 2: Targeted search based on discovered events
        ↓
Round 3: Look up official announcements and regulatory filings
        ↓
Write Python script to resolve original URLs
        ↓
Python execution fails; switch to PowerShell
        ↓
Resolve URLs and batch-fetch original pages
        ↓
Read originals and uncover new leads
        ↓
Follow-up search to verify and exclude irrelevant events
        ↓
Filter and merge candidate news
        ↓
Draft report, revise report, save file
```

#### Step 1: Receive task and make a plan

① Extract key requirements from the user's prompt.

② Set the current task objective and focus.

③ Define the execution plan.

④ Verify the above steps succeeded and execute according to plan.

#### Step 2: Dynamic search

**Search keywords evolve as new information comes in.**

Start with broad searches based on the target company and date range, then run multiple follow-up rounds on newly discovered leads while pinning down original publication links and timestamps.

Along the way, the model leverages prior domain knowledge to make active associations—for example, knowing that US-listed companies must file an "8-K" for material events and proactively searching Nvidia's official site for it.

This yields AI-summarized search snippets plus redirect links to source websites.

#### Step 3: Fetch original sources

At this point, search summaries cover multiple events, but two issues remain:
- Claims in search summaries still require verification against the original text.
- Many links are Google intermediate redirect URLs.

The task focus shifts to verifying original links.

Along the way, a link-resolution utility may be needed to convert redirect links into destination URLs.

Once destination URLs are obtained, the pages can be opened to read the original articles.

#### Step 4: Batch-open pages and read originals

Batch-extract page titles, publication dates, time-related metadata, body excerpts, and HTTP access status, then call tools to read them.

Run follow-up searches and fetch originals for new leads discovered inside the articles.

Exclude news that does not meet the criteria, such as out-of-window articles.

#### Step 5: Organize candidates and merge duplicate events

Update task progress and compile candidate sources while drafting the report.

Merge coverage of the same event from multiple outlets, distilling 68 candidate records into 4 major event groups.

Draft the report based on the verified information and deliver the final output.

</details>

<details>
<summary>Expand: 02 Codex + GPT-6.3 Astra Full Breakdown</summary>

#### Overall Flow

```text
Receive user task
    ↓
Initialize search logging script
    ↓
Round 1 broad search: company news, chips, exports, orders
    ↓
Round 2 broad search: industry partnerships, market news, SEC filings
    ↓
Open official newsroom archive; discover board statement
    ↓
Targeted search for executive changes and SEC filings
    ↓
Open official announcements and regulatory filings
    ↓
Follow investigation leads into China business and export controls
    ↓
Discover congressional letter and Senate actions
    ↓
Targeted search on government websites
    ↓
Verify publication timestamps
    ↓
Build candidate news pool: classify, merge, and prune
    ↓
Generate report, validate file, and deliver
```

#### Step 1: Receive task and build a retrieval log

① Extract the target company, date range, timezone, and delivery requirements from user input.

② Check the current time to establish the starting timestamp of the retrieval run.

③ Write a temporary JavaScript helper to log call parameters, returned results, and which retrieval round produced each lead whenever a web tool is invoked.

#### Step 2: From broad search to targeted search

**Use the model's existing knowledge to set initial directions, then narrow the scope using concrete leads from search results.**

When researching Nvidia, the model proactively thought of AI chips, export controls, product orders, and data center partnerships, searching both Nvidia's official site and SEC filings.

Once search snippets mentioned Colette Kress stepping in as interim CEO, the model combined her surname, title, and event date into new queries restricted to the SEC website to locate the corresponding 8-K filing.

#### Step 3: Open originals and follow new leads

Use web tools `open` to load pages and `click` to follow links—for example, opening Nvidia's official news archive and clicking into the board statement to read the full text.

**Original pages both verify existing facts and supply keywords for the next round of search.**

For instance, while researching chip export regulation, the model found a joint letter from lawmakers. After reading it, it combined the two lawmakers' surnames (`Wyden`, `Neal`) with the letter date and export-record keywords to search the US Senate Finance Committee website for related releases.

#### Step 4: Verify publication times and fill gaps

Use `find` within web pages to look for "Published" timestamps and exclude out-of-window news.

When an official statement only lists a date, run follow-up searches for contemporaneous media reports to confirm the latest time by which the news was publicly known. If the exact first-publication time still cannot be established, state that explicitly in the report.

If a page fails to open, retry with the full URL. Sources whose body text still cannot be read are marked as pending verification.

#### Step 5: Organize candidate sources and merge duplicate events

Assign each candidate source a unique ID and record its title, outlet, publication time, original URL, summary, and selection rationale so every conclusion in the report traces back to its source and retrieval step.

Classify 80 candidate sources into 6 kept, 15 merged, 6 pending verification, and 53 discarded, distilling two major event groups:

- Board investigation and executive transition.
- Chip export licensing, overseas cloud services, and end-user scrutiny.

After generating the Markdown report, run a script to verify valid UTF-8 readability and check that all 5 sections, 80 candidate records, and 11 web-call batches are complete.

</details>

<details>
<summary>Expand: 04 Perplexity Computer Full Breakdown</summary>

#### Overall Flow

```text
Receive user task
    ↓
Define retrieval dimensions, source standards, and stopping criteria
    ↓
Round 1: Broad search on company news and quarterly earnings
    ↓
Round 2: Search executive changes, share price, and export news
    ↓
Round 3: Search market sell-off reasons and export controls
    ↓
Round 4: Reconstruct event timeline and investigate board actions
    ↓
Round 5: Fetch official statements and check market reaction
    ↓
Round 6: Search analyst ratings and check business orders
    ↓
Organize candidate news and cross-verify
    ↓
Merge duplicate events and discard out-of-window items
    ↓
Form investment conclusions and note unconfirmed items
```

> This section is reconstructed from the retrieval log and candidate table in Perplexity Computer's final report. Raw local invocation logs were not saved, so the exact sequence and triggers of each search batch cannot be independently verified.

#### Step 1: Break down the investment question and make a retrieval plan

① Extract the target company, news time window, and investment horizon.

② Break "material impact on a medium-to-long-term investor" into concrete questions: What changed in corporate governance or operations? Do export policies affect sales? Have analysts revised expectations? Is the stock move company-specific or sector-wide?

③ Set source requirements: aim for at least two independent sources per event, with at least one from a wire service, company announcement, or regulatory filing.

④ Set stopping criteria: stop when each event has a primary document plus at least two independent media reports and further searches only return duplicates or out-of-window items. In practice, some events did not fully reach this bar.

#### Step 2: Search in parallel by topic and filter dates early

**Search distinct investment questions separately, varying Chinese/English terms and keywords for the same topic.**

Round 1 searched general Nvidia news and quarterly earnings in parallel. For earnings, besides the company name and month, it queried "Q3 FY2027" and "results date" to check the exact fiscal quarter and release date. Results showed earnings were scheduled for November 17, outside the November 8–14 window, so it was discarded.

Rounds 2 and 3 searched executive changes, stock performance, and China export controls separately. On stock performance, it checked both Nvidia's historical prices and the broader semiconductor sector to establish market context.

#### Step 3: Reconstruct the timeline and verify originals and market reaction

After spotting the November 12 executive transition news, Round 4 searched backward across November 10 and 11 and checked board developments, uncovering the November 8 company statement.

Round 5 fetched the full text of the board statement to verify what the company had confirmed at that time, while checking the next trading day's market reaction and keeping pre-market drop reports separate from historical closing prices.

For "resigned" in the official press release versus "ousted" in media reports, both sources and wordings were preserved separately. Those two phrasings alone do not confirm the exact reason for the departure.

#### Step 4: Check analyst views and look beyond the dominant story

**When one story dominates search results, proactively switch keywords to check whether other investment angles were missed.**

Round 6 did two things in parallel:

- Followed the executive transition into analyst ratings and price targets, comparing adjustment dates across sources. Because original broker reports were not obtained, the report noted data sources and date discrepancies.
- Dropped executive-change keywords and searched Rubin, customer orders, and commercial partnerships instead. The business announcements found fell outside the date window, so the report stated only that this pass found no qualifying announcements.

#### Step 5: Merge duplicate sources and separate facts, reports, and judgments

Out of 32 candidate records, 23 were kept, 5 merged, and 4 discarded, organized into 5 groups covering the board investigation, executive transition, ouster rumors, analyst ratings, and market reaction.

Ratings and share-price reactions help gauge how the market interprets an event, but multiple reactions during the same period may share a single cause and should not be double-counted when assessing impact.

The report closed with unconfirmed items and evidence gaps. Per its call table, the 6 batches included 11 web searches and 1 standalone page fetch. The board statement was read in full, the SEC-filed transition press release was only partially read, and the full 8-K main document was not obtained.

</details>

<details>
<summary>Expand: 05 Antigravity + Claude Opus 5.5 Full Breakdown</summary>

#### Overall Flow

```text
Read task requirements and run broad searches by company and date
    ↓
Extract names, related companies, and litigation leads from snippets
    ↓
Query SEC filing index; read 8-K main document and exhibits
    ↓
Resolve redirect links, fetch news bodies, and trace citations
    ↓
Filter contemporaneous reports from Wikipedia references and verify originals
    ↓
Query market data API for share prices; check export controls and analyst ratings
    ↓
Merge duplicate sources, flag unverified items, and draft report
```

#### Step 1: Start with broad company-and-date searches

① Read the user prompt to establish the target company, date window, and delivery format.

② Run parallel searches for "Nvidia NVDA news November 2026", "Nvidia stock November 10 2026", and "Nvidia November 13 2026" to sample monthly news, single-day market moves, and end-of-week updates.

③ Extract concrete leads from returned snippets—for instance, November 13 results surfaced Colette Kress and Megaspeed, prompting next-round searches on the interim CEO arrangement and that company's relationship with Nvidia.

#### Step 2: Trace major events to official filings

After finding executive transition news, query the SEC EDGAR filing index by date and form type to locate the November 12 8-K, then read both the main filing and press release exhibit EX-99.1.

**When checking whether news falls inside the target window, distinguish the event date from the public disclosure time.**

In this run, the filing recorded a board decision date of November 11 and an SEC acceptance timestamp of November 12 at 08:52:41 EST, which converts to 05:52:41 UTC-8 in the user's requested timezone.

#### Step 3: Fetch article bodies and chase original reports along citations

Because search tools returned snippets and redirect links, Claude used PowerShell to resolve destination URLs and wrote a reusable fetch script to extract page titles, publication dates, and body excerpts.

Even an HTTP 200 response can return only a navigation bar; when that happens, the missing body must still be recorded.

After reading TradingKey paraphrase a Semafor report, Claude combined Semafor, US DOJ, antitrust investigation, and Super Micro into new queries to find the original piece. Because the Semafor original could not be accessed, the report retained the secondary attribution.

#### Step 4: Switch paths when snippets conflict; verify prices with market data

**Identify what evidence is missing first, then pick the right tool to obtain it.**

- When a clean timeline was missing, Claude downloaded the raw Wikipedia page text, extracted dates, outlets, and URLs from its references, filtered for reports within the target window, and went back to the original outlets to read them (for example, finding CNA's reporting on a Megaspeed subsidiary). Wikipedia was used strictly as an index.
- To verify stock moves, Claude called the Yahoo Finance market API directly for daily OHLCV data, computing the weekly percentage change from the prior Friday's close to the target Friday's close instead of mistaking an intraday low for a closing price.

#### Step 5: Filter candidates by evidence quality and assemble the report

Finally, it ran follow-up searches on China export controls and analyst ratings. Lawsuits whose filing date could not be confirmed were marked pending verification; suspicious price-target changes lacking primary backing were discarded.

Out of 46 candidate records, 7 were kept (including 1 index-only entry), 25 merged, 6 pending verification, and 8 discarded, yielding 4 groups: executive transition, board investigation, export controls & litigation risk, and market reaction.

The report also disclosed coverage gaps: retrieval focused on governance and regulatory risks, so product, customer, supply chain, and analyst updates could still have blind spots.

</details>

<details>
<summary>Expand: 06 ChatGPT (Work Mode) Full Breakdown</summary>

#### Overall Flow

```text
Clarify what news would change a medium-to-long-term investment thesis
    ↓
Run date-bounded broad searches while opening newsroom, IR page, and SEC portal
    ↓
Notice other months leaking into results; switch to quoted dates, domains, and topic terms
    ↓
Verify company releases, regulatory filings, lawmaker letters, and media reports
    ↓
Search customer orders and supply chain; page through official newsroom archive
    ↓
Discover South Korea chip partnership; verify release date and technical division of work
    ↓
Follow Southeast Asian media coverage to Singapore regulator primary text
    ↓
Merge duplicates and separate facts, investment inferences, and unverified items
```

> This section is reconstructed from the call table and candidate table in ChatGPT's final report. No independent local backend logs exist to verify each cloud action step by step.

#### Step 1: Define what is worth chasing first

① Extract the company, date window, and investment horizon, using the user's UTC-8 timezone to decide whether items were publicly released between November 8 and 14.

② Break "substantive impact" into four questions: Who is making operating decisions? Which markets can the company still access? Can customer demand convert into orders and revenue? Does the company's long-term competitive position change?

③ Search both the open web and Nvidia's newsroom by company and date, while checking the official news archive, investor relations site, and SEC filing portal.

#### Step 2: Inspect results and refine queries and sources

Round 1 used `after:` and `before:` date operators, yet December articles still leaked in. Next, it placed exact dates in quotes alongside keywords like Reuters and chips, then scoped queries to official domains by event.

For example, after finding the board investigation lead, it checked the 8-K on SEC, the board statement on Nvidia's site, and timestamped media reports to establish when the news became public. When a company news page failed to load, it switched to the version hosted on the investor relations site.

#### Step 3: Page through the official archive to catch what keyword search misses

**Known events can be dug into with keywords; when you do not yet know what happened, browse the company's announcement archive by date.**

Beyond searching Rubin, TSMC, CoreWeave, and data center orders, ChatGPT returned to Nvidia's newsroom archive found in Round 1 and paged backward chronologically:

- Pages 2 and 3 were still December; pages 4 and 5 reached mid-to-late November.
- Pages 6 and 7 contained target-week entries, and it opened a batch of those releases one by one.
- Page 8 reached November 6 and earlier, confirming the archive pass had cleared the start of the target week.

Paging uncovered the South Korea chip partnership announcement. ChatGPT then used the partner names from the release to verify publication timing and read the original text to check each side's role.

#### Step 4: Follow reporting to regulators and verify the scope of investigations

Starting from chip-transshipment investigation leads in Malaysia, it searched Megaspeed, Malaysia, and Singapore. After reading that Singapore police were still investigating, it searched with `site:mha.gov.sg` and opened the Singapore Ministry of Home Affairs primary release.

During verification, it tracked three questions separately: Which agency is investigating? What conduct is being investigated? Which entities are supported by current evidence? For example, Malaysia's inquiry into chip re-exports and Singapore's inquiry into server procurement declarations cannot be merged into "illegal transshipment is proven."

#### Step 5: Merge events by investment impact and state conclusion boundaries

The report logged 42 web tool calls and 148 candidate records (including duplicate hits and syndicated mirrors): 18 kept, 35 merged, 7 pending verification, and 88 discarded, grouped into executive transition, export compliance & Southeast Asia channel scrutiny, and the South Korea inference-system partnership.

**Even when an announcement is authentic and within the date window, you still must judge how strong an investment conclusion it supports.**

The South Korea partnership could affect Nvidia GPU usage, but the release gave no deployment volume, so it cannot be used to estimate revenue.

</details>

<details>
<summary>Expand: 10 Claude Code + DeepSeek V4.1 Flash Full Breakdown</summary>

#### Overall Flow

```text
Load search and web-fetch tools; run broad Chinese and English date searches
    ↓
Extract governance, investigation, and customer-financing leads and search each
    ↓
WebFetch fails; switch to CLI to download public filings and extract body text
    ↓
Verify Nvidia 8-K and exhibits; locate accessible media syndications
    ↓
Follow from Nvidia to counterparty and read Anthropic's SEC filing
    ↓
Check financing, succession, export controls, and product partnerships; separate in-window vs. later news
    ↓
Merge candidates, draft report, and run script to validate IDs and tables
```

> This section keeps the model name used in the experiment. The raw session log records the model identifier as `deepseek-flash`, so the exact version cannot be confirmed from logs alone. Steps below are grouped by investigative purpose; in actual execution, multiple leads progressed in parallel.

#### Step 1: Broad date search and entity extraction

① Load `WebSearch` and `WebFetch` via `ToolSearch`, and check UTC and local time via `Bash`.

② Search "Nvidia NVDA news November 10 2026", "Nvidia news week November 9 2026", and "英伟达 2026年11月 消息" to scan single-day, weekly, and monthly scopes.

③ Round 1 snippets already surfaced Kress, Wachtell, Megaspeed, and Anthropic. It investigated the board inquiry, CEO change, and interim successor first, then followed up on law-firm retention, litigation, export controls, and customer financing.

#### Step 2: After fetch failures, diagnose download and text extraction separately

Five `WebFetch` calls failed because the tool could not complete domain security verification. Claude Code then used `Bash` with `curl` to download public files and Python to extract body text and publication dates from HTML.

For Nvidia's SEC filing, the press-release exhibit downloaded cleanly, but printing its body hit encoding errors twice before succeeding with UTF-8 output. It then inspected the filing's directory index to locate the main 8-K and verify the board-decision versus announcement dates.

**Successful download, readable body text, and content sufficient to support a claim are three separate checks.**

#### Step 3: Follow the deal to the counterparty's filing to verify amounts and terms

Round 1 snippets mentioned Nvidia potentially participating in Anthropic's IPO. Follow-up queries narrowed from "Anthropic IPO Nvidia" down to dollar amounts, private subscription terms, and filing dates.

Search snippets already gave proposed share counts, roughly $10 billion in size, and a $74 per-share assumption. Claude Code then queried Anthropic's SEC filing index, downloaded the amended registration statement (S-1/A), and extracted paragraphs mentioning NVIDIA.

**When studying a company's transaction, also check what the counterparty disclosed.** Reading the primary filing verified the snippets and filled in co-subscribers and closing conditions, avoiding turning a conditional subscription into a completed investment.

#### Step 4: Use syndicated reprints when originals are blocked, and audit unpursued leads

When some English outlets were unreachable, Claude Code turned to KBS, Seoul Economic Daily, and sites carrying Reuters wire copy to extract body text and timestamps. For instance, two Korean outlets covered the same AI financing plan while citing the same upstream report—counting independent evidence requires tracing back to the original source.

After spotting the South Korea chip partnership lead, DeepSeek only logged and discarded the Seoul AI Day event blog, missing the standalone partnership announcement that ChatGPT found.

#### Step 5: Merge sources by event and validate the report and logs

Out of 66 candidate records, 17 were kept, 43 merged, 1 pending verification, 3 discarded, and 2 placed in out-of-window follow-ups, organized chronologically into 8 event groups spanning governance, litigation, export controls, customer financing, and succession.

After drafting, a script verified that call and candidate IDs had no gaps, Markdown table column counts matched, and all five sections were present. The report's call table listed 86 entries, while the full session log recorded 110 :concept[tool calls]{id="tool-use"}, including writing, revision, validation, and file-moving operations.

</details>

### Best Practices Worth Keeping from Each Setup

The two capabilities I most want to keep from this experiment are Claude Code + DeepSeek's ability to trace a transaction to the counterparty's filings, and Antigravity + Claude Opus 5.5's habit of switching sources when evidence is missing. The former expands an investigation from one company to both sides of a deal; the latter finds verifiable primary text and structured data when media summaries conflict.

However, digging deep into already-found leads alone still risks missing news that never got picked up in the first place. So I plan to use Perplexity's investment-dimension breakdown to structure Round 1 search, and ChatGPT's official-newsroom paging method to catch omissions.

Each group below selects only 1–2 representative practices. Step numbers map to the new workflow in the next section. Cases for 04 and 06 come from their final reports' self-logs; other runs have local execution logs. Results in the tables describe materials retrieved in this experiment and do not imply independent verification of the underlying news.

#### First: solve "Did we find it?"

| Setup | Core Strength & Concrete Action | Experiment Case & Result | Workflow Position |
|---|---|---|---|
| 03 In-house MVP | Recognize data-source date limits by comparing returned dates against the user window first | Querying Nov 8–14 returned 3 items all dated Dec 23. Explicitly reported in Round 1 that the tool did not cover the target week, avoiding mistaking zero hits for zero events | Step 1 |
| 04 Perplexity | Search separately by investment question: governance, regulation, ratings, stock & sector, macro | Beyond executive news, found rating-change tables and historical closes, separating analyst expectations from market moves. Did not obtain original broker reports | Step 1–2 |
| 04 Perplexity | Deliberately drop trending-event keywords to check other angles | Final batch searched Rubin, customer orders, and partnerships; found only out-of-window releases. Confirmed that pass found no qualifying releases and a business-angle gap remained | Step 6 |
| 06 ChatGPT | Browse official company announcements by date | Found target-week entries on pages 6–7 of Nvidia's newsroom, uncovering the South Korea chip partnership | Step 2–3 |
| 06 ChatGPT | Judge what conclusion a release can actually support | Partnership may alter GPU usage, but volume was undisclosed, so revenue estimates were not raised | Step 6 |

#### Second: solve "Where to get the evidence?"

| Setup | Core Strength & Concrete Action | Experiment Case & Result | Workflow Position |
|---|---|---|---|
| 10 Claude Code + DeepSeek Flash | Pivot the target entity along transaction links to read the counterparty's regulatory filings | Followed snippets on Nvidia's Anthropic IPO participation to Anthropic's S-1/A. Snippets already had size, shares, and assumed price; reading the filing verified each item and added co-subscribers and closing conditions | Step 4 |
| 10 Claude Code + DeepSeek Flash | Diagnose web access, download, and text extraction separately | Five WebFetch calls failed domain security checks. CLI download obtained the public SEC exhibit, then hit two encoding errors; switching to UTF-8 revealed the body, and the filing index led to the main 8-K | Step 5 |
| 05 Antigravity + Claude Opus 5.5 | Trace original reports from reference lists | When summaries conflicted, extracted outlets, dates, and URLs from Wikipedia source text, locating CNA's Malaysia investigation report and reading excerpts. Encyclopedia served only as an index | Step 4 |
| 05 Antigravity + Claude Opus 5.5 | Pick structured data sources to verify numbers | Pulled daily OHLCV from Yahoo Finance and recomputed the weekly drop (~12.7%) across two consecutive Friday closes. Verifies the price move without attributing cause to individual stories | Step 5 |

#### Third: solve "Can it be traced and corrected?"

| Setup | Core Strength & Concrete Action | Experiment Case & Result | Workflow Position |
|---|---|---|---|
| 02 Codex + GPT-6.3 Astra | Log parameters, outputs, and upstream calls during search, assigning IDs to candidates | Batch 6 found lawmaker letter C611; Batch 8 searched the Senate site with Wyden, Neal, and date. Follow-up release C801 failed to open twice, yet read letters and unread releases stayed clearly separated | Step 3–6 |
| 01 Antigravity + Gemini Carbon | Batch-resolve redirect URLs first, then prioritize which originals to read | Resolved 68 destination URLs in the first pass, selected 16 to fetch (12 succeeded, 4 returned 403), cleanly separating "found URL" from "read content" | Step 5 |
| 01 Antigravity + Gemini Carbon | Re-check whether citations support wording after drafting | Found a Senate PDF was inaccessible during post-draft checks and softened the citation so readers would not assume the full PDF was read | Step 6 |

## 4. The New Retrieval Workflow

The agent should do two things well:
- First, proactively uncover material news the user does not yet know about.
- Second, once a lead is found, locate the primary text and judge what it actually proves.

```text
User input: What Nvidia news from Nov 8 to Nov 14 is worth watching?

Step 1: Define which questions to investigate
    │
    │  Corporate governance, products, orders, policy, ratings, etc.
    ↓
Step 2: Find news via two channels in parallel
    │
    ├── Channel 1: Search news separately for each question
    │
    ├── Channel 2: Open the official site and browse recent announcements
    ↓
Step 3: Organize discovered news and new leads
    │
    │  Who? What happened? Which companies are involved?
    │  What questions remain unresolved?
    ↓
Step 4: Dig deeper along new leads
    │
    ├── Involves another company → check the counterparty's announcements/filings
    ├── Involves government policy → check official government websites
    ├── Involves media paraphrase → trace the original report
    ├── Involves stock prices → check market data APIs
    ↓
Step 5: Read original sources and verify facts
    │
    ├── Found a major new lead → return to Step 3
    ├── Evidence still insufficient → return to Step 4
    ├── Information is sufficient → continue
    ↓
Step 6: Audit omissions, filter news, and generate the report
```

### Step 1: Break "material news" into concrete questions

Record the company, date window, timezone, and investment horizon first.

Work through the checklist below so retrieval does not fixate on the single hottest story of the week.

| Retrieval Dimension | Round-1 Questions to Answer | Priority Sources |
|---|---|---|
| Corporate governance & legal | Whose decision-making power changed? What stage is a lawsuit or investigation at? | Company statements, 8-K filings, court documents |
| Regulation & market access | Which products or regions could be restricted? Is policy proposed or already in effect? | Regulators, lawmaker letters, formal rules |
| Operations & customer demand | Are there new orders, delivery changes, or customer financing shifts? | Company & customer releases, earnings, prospectuses |
| Products & long-term competition | Which partnership could change product usage, pricing, or substitution? | Both partners' newsrooms, technical announcements |
| Analyst ratings & expectations | Which institution changed what view, and on what basis? | Original research reports, rating tables, bylined coverage |
| Share price, sector & macro | Did peers move at the same time? Are intraday and closing figures kept consistent? | Daily market data, peer data, macro release calendars |

### Step 2: Search news by question while browsing the company's announcements for that week

**The first method is searching with specific questions.** For example, to check whether customers added orders, search `Nvidia data center orders November 2026`. To check export policy, switch to `Nvidia export controls November 2026`. Search each question independently so every query is not hijacked by the same trending person's name.

**The second method is browsing announcement lists directly.** If you do not yet know a partner's name, it is hard to find a partnership by keyword—but as long as you know the target company, you can inspect what it published that week.

① Find the company's "Newsroom" or "Investor Relations" page (or search `NVIDIA newsroom`, confirm the domain belongs to the company, and open "All News" or the archive). For US-listed companies' regulatory filings, open the filing list on the SEC EDGAR system by company name or ticker.

② Page backward chronologically from newest to oldest until you pass the start of the target week.

③ Save the titles, dates, and links within the target week, noting any missing pages or out-of-order dates.

### Step 3: Pick leads worth pursuing from inside an article

Even an event roundup can hide a significant partnership. Record the participating companies, specific plan, and source URL first, then look for a standalone announcement to verify it.

**Take the South Korea chip partnership as an example.** Nvidia's release noted that South Korean chipmaker Rebellions plans to connect its chips to Nvidia's platform for deployment by SK Telecom. The new chips would offload part of the workload previously handled by GPUs, while how much revenue Nvidia earns depends on how much customers buy and when delivery happens.

### Step 4: Find whoever knows the most about the event and check what they published

When a company announces a partnership, check the partner's website too—a chipmaker may describe the technical split, while a customer may disclose purchase volumes and launch timelines.

Another example comes from the DeepSeek run: it was researching Nvidia, yet read Anthropic's prospectus. The reason is straightforward—Nvidia planned to subscribe for shares, and Anthropic was the issuer. To verify subscription terms, search `NVIDIA` inside Anthropic's SEC filing and read the clauses surrounding the dollar figure.

| Current Lead | Next Action | Expected Output |
|---|---|---|
| A company announces an investment, order, or partnership | Check the counterparty's filings and official site using company name, amount, and contract terms | Distinguish plans, conditional commitments, signed contracts, and completed deliveries |
| Media only writes "according to [outlet]" | Extract outlet name, quoted phrase, and date; follow citations or references to the original | Confirm the true origin and identify syndicated reprints |
| Reports claim a government investigation | Check the regulator, case number, or original letter | Separate target entities, scope of inquiry, and conclusions |
| Multiple dates appear for the same event | Check official releases, filing versions, first public report, and syndication timestamps | Distinguish event date, first disclosure date, update date, and reprint date |

### Step 5: Read the original text and separate what is confirmed from what remains unknown

① Batch-resolve destination URLs and deduplicate, prioritizing primary materials. Record separately whether each URL was accessible, whether key paragraphs were actually read, and whether those paragraphs support the drafted claim.

② If a page returns only navigation, check whether the body was fully loaded; if a downloaded file cannot be read, inspect its format, encoding, and truncation. When access is blocked, look for another official channel or readable independent source and record the access gap.

③ For dollar figures, check currency, denominator, and closing conditions; for share prices, check trading day and intraday vs. closing basis. Multiple websites reprinting the same wire-service dispatch count as one original report.

### Step 6: Revisit the initial questions, merge duplicates, and write the investment impact

Before delivery, review every dimension from Step 1 and mark each as "evidenced," "checked with no findings," "blocked/unverified," or "not yet checked." Prioritize filling the last two categories when they could change the investment thesis.

Stop the run once date-ordered announcement lists cover the target week, key events have supporting evidence or documented gaps, and follow-up searches only yield duplicates or out-of-window items. List unverified major leads separately rather than presenting them as confirmed facts.

Organize the final report by event, stating what happened, how far the evidence goes, what it may affect, and what still needs verification next. Before delivery, re-check every figure, date, and key phrasing against its original source.

### How to Verify Whether the New Workflow Works

In the next round, re-test two leads that have already surfaced:

- **South Korea partnership**: starting from the Seoul AI Day event roundup, can the system locate the standalone partnership announcement and explain why it is worth tracking?
- **Anthropic subscription**: starting from Nvidia-related coverage, check whether the system can find the counterparty's S-1/A and distinguish the assumed share price, single-company subscription amount, combined total across participants, and closing conditions.

These two cases test whether the system can uncover events buried inside roundup coverage, and whether it can verify a seemingly concrete claim all the way down to original filing clauses.
