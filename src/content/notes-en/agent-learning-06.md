---
title: "Agent Learning Notes 06: Agentic RL, RSI and Personal Agent"
description: "An overview of the core Agentic RL loop and its five stages (data, models, training, evaluation and iteration), together with the core ideas of RSI (Recursive Self-Improvement) and Personal Agent."
translation:
  mode: auto
  sourceHash: "sha256:445f808282659bad965f4e20b28fd3be3df6ef8c18c4dd3896722d90a2e4a839"
  generatedHash: "sha256:7a7acbed08684dcb93b69c798f43ec4fe3ec292a8e3e8e4d231f04c6d8932133"
  rulesVersion: 1
---

## 1. Agentic RL

==The core loop of Agentic RL: receive task → think → call tools → observe results → revise → complete task → update the model based on success or failure.==

```mermaid
flowchart LR
    A["Receive task"] --> B["Think"]
    B --> C["Call tools"]
    C --> D["Observe results"]
    D --> E["Revise"]
    E --> B
    E --> F["Complete task"]
    F --> G["Update model from outcome"]
```

The end-to-end process breaks down into five stages:

### 1) Data

- **Task structure:** A task should include an **initial state**, **actions / tools**, **environment feedback** and a **reward**.
- **Data sources:** Program synthesis, real environment logs, adapted benchmark problems, and more.

### 2) Models

- Models such as the Qwen family, DeepSeek, GLM, Kimi and Llama can all be used as base models.
- Choose the model size based on task complexity, from a few billion to tens of billions of parameters; in essence, it is the model invoked inside an :concept[agent]{id="ai-agent"}.

### 3) Training

- Give the model a task and let it interact with the environment over multiple turns (:concept[calling tools]{id="tool-use"}, executing actions, etc.).
- Compute the reward from the interaction outcome (for example, `test pass score - penalty for invalid actions`).
- Update the model using reinforcement learning algorithms such as PPO or GRPO.

### 4) Evaluation

Evaluation looks beyond the final outcome to cover process reliability, efficiency and generalization:

| Dimension | Metrics |
| --- | --- |
| Task effectiveness | Final task success rate, first-call success rate |
| Tool-use quality | Tool call format and parameter validity rate, recovery rate after tool failures |
| Cost and stability | Cost to complete a task, timeout or infinite-loop rate |
| Generalization and retention | Success rate on unseen tasks or tools, whether existing capabilities regress |

### 5) Iteration

Use the issues surfaced by evaluation to iterate on data, reward design and training strategy in a continuous improvement loop.

---

## 2. RSI (Recursive Self-Improvement)

==RSI (Recursive Self-Improvement) refers to a model system improving itself autonomously—"the ability to improve its own capabilities."==

From an evolutionary perspective, RSI resembles what happens when Agentic RL becomes automated:

```mermaid
flowchart TD
    A["AI designs a better Agentic RL pipeline on its own"] --> B["Uses it to train a successor version<br/>whose ability to design training pipelines is even stronger"]
    B --> C["The successor designs an even better training pipeline"]
    C --> B
```

---

## 3. Personal Agent

==An AI assistant that understands your preferences, can use your tools, and completes multi-step tasks on your behalf within the scope you authorize.==

Three core characteristics:

- **Knows your preferences:** Understands your habits, goals and context.
- **Uses your tools:** Can directly invoke the tools and services you use day to day.
- **Acts within authorization:** Autonomously plans and executes multi-step tasks within clearly authorized boundaries.

## Related Notes

- [[agent-learning-04]]
- [[agent-learning-05]]
