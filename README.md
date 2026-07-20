# Onboarding Flow Generator

An AI-first, multi-agent system for generating structured onboarding flows using real onboarding research, UX patterns, design guidelines, and cross-product insights.

Instead of designing every onboarding journey from scratch, the system turns existing organizational knowledge into a reusable decision-making layer. A team of specialized agents analyzes a problem, proposes an onboarding structure, defines interaction patterns, reviews the solution, and iterates on it before producing the final flow.

## Why this exists

Onboarding flows often get designed independently across products.

Over time, this can lead to:

* The same information being collected multiple times
* Unnecessary fields being added upfront
* Inconsistent interaction patterns
* Missed opportunities for auto-fill and data reuse
* Compliance requirements being handled differently across flows
* Design decisions changing during implementation
* Teams repeatedly solving problems that another product has already solved

This project explores a different approach:

**What if onboarding design could learn from every onboarding flow we have already built?**

The system combines documented onboarding flows with reusable UX knowledge and runs them through a multi-agent pipeline to generate a more consistent starting point for new onboarding experiences.

---

# How the system works

```text
Problem Statement
       ↓
Research Agent
       ↓
Flow Architect Agent
       ↓
Interaction Agent
       ↓
Optimization Agent
       ↓
Feedback Loop
       ↓
Final Onboarding Flow
```

The agents do not work independently in isolation.

They share context through a common knowledge base and communicate through a message bus. The Optimization Agent can also send feedback to the Flow Architect, causing the flow to be revised and evaluated again before the final result is returned.

---

# The Agent Team

## 1. Research Agent

The Research Agent understands the onboarding problem before any screens are proposed.

It uses the existing knowledge base to identify:

* Relevant onboarding precedents
* Similar user types and flows
* Operational constraints
* Known UX problems
* Applicable insights and guidelines
* Potential risks that should influence the solution

Its job is to establish **what problem should actually be solved**.

---

## 2. Flow Architect Agent

The Flow Architect converts the research into an onboarding structure.

It determines:

* Number of onboarding stages
* Step sequence
* Information required at each stage
* What should happen upfront
* What can be deferred
* Where branching may be required
* Opportunities for progressive onboarding

Its job is to answer:

**What should the onboarding journey look like?**

---

## 3. Interaction Agent

The Interaction Agent translates the flow into screen and interaction logic.

It considers:

* Appropriate input components
* Field grouping
* Radio buttons vs dropdowns
* Single-select vs multi-select
* Auto-fill opportunities
* Default values
* Helper information
* Conditional fields
* Verification states

Its job is to turn the journey into something that can become an actual interface.

---

## 4. Optimization Agent

The Optimization Agent acts as the final reviewer.

It checks the proposed experience against the research, patterns, guidelines, and insights.

It can flag issues such as:

* Redundant fields
* Information that could be collected later
* Duplicate verification
* Unnecessary manual input
* Poor interaction choices
* Missed auto-fill opportunities
* Excessive onboarding complexity

If problems are found, feedback is sent back to the Flow Architect.

The system can revise and evaluate the flow again before producing the final result.

---

# The Knowledge Base

The agents are grounded in four structured datasets inside `/data`.

## `onboarding_flows.json`

Contains documented onboarding journeys from existing products.

This represents:

**What currently exists?**

Examples include different self-onboarding, assisted onboarding, business onboarding, worker onboarding, and operational onboarding models.

---

## `patterns.json`

Captures recurring UX and system patterns observed across onboarding experiences.

Examples:

* Progressive onboarding
* OTP verification
* Auto-fetch from verified IDs
* Multi-step flows
* Dashboard-driven onboarding
* Conditional branching
* Deferred onboarding
* Contextual helper information

This represents:

**How are onboarding problems currently being solved?**

---

## `guidelines.json`

Contains reusable UX rules derived from research and observed patterns.

Examples:

* Prefer radio buttons for small option sets
* Avoid collecting information twice
* Auto-fill information when reliable data already exists
* Defer non-critical information where possible
* Clearly distinguish single-select and multi-select interactions
* Avoid unnecessary cross-system journeys

This represents:

**What should a good onboarding flow do?**

---

## `insights.json`

Contains higher-level learnings derived by comparing flows and observing real operational behavior.

This represents:

**Why do certain onboarding decisions work or fail?**

Together, these four files form the knowledge layer used by the agent system.

```text
Onboarding Flows
       +
Patterns
       +
Guidelines
       +
Insights
       ↓
Shared Knowledge Base
       ↓
Agent Team
       ↓
Generated Onboarding Flow
```

---

# Project Structure

```text
onboarding agents/
│
├── data/
│   ├── onboarding_flows.json
│   ├── patterns.json
│   ├── guidelines.json
│   └── insights.json
│
├── src/
│   ├── agents/
│   │   ├── research-agent.js
│   │   ├── flow-architect-agent.js
│   │   ├── interaction-agent.js
│   │   └── optimization-agent.js
│   │
│   ├── agent-framework/
│   │   └── shared agent infrastructure
│   │
│   ├── data-loader.js
│   ├── formatter.js
│   ├── pipeline.js
│   └── index.js
│
├── public/
│   └── web interface
│
├── prototype/
│
├── server.js
├── package.json
└── TARMAC-SETUP.md
```

---

# Getting Started

## Step 1: Clone the repository

Clone the project to your local machine and navigate to the onboarding agent directory.

```bash
git clone <repository-url>
cd "onboarding-flows/onboarding agents"
```

---

## Step 2: Install dependencies

Make sure Node.js and npm are installed.

Then run:

```bash
npm install
```

The current project uses Express to serve the web experience and API.

---

# Option A: Run the Web Prototype

## Step 3: Start the server

Run:

```bash
npm start
```

This starts the application using `server.js`.

By default, the application runs on:

```text
http://localhost:3000
```

Open that address in your browser.

---

## Step 4: Describe the onboarding you want to create

Enter a problem statement such as:

```text
Create a self-onboarding flow for warehouse candidates who need identity verification before joining.
```

You can provide additional context such as:

```text
User type: Warehouse candidate
Onboarding mode: Self onboarding
Government IDs: Aadhaar and PAN
Volume: 500+ candidates per day
First value moment: Candidate becomes eligible to join
Constraints: Low digital literacy, poor network connectivity
```

The richer the context, the more relevant the generated flow can be.

---

## Step 5: Generate the flow

The request is sent to the generation API.

Internally, the system enriches the problem statement with any additional information supplied and passes it into the multi-agent pipeline.

```text
Input
  ↓
Research
  ↓
Architecture
  ↓
Interaction Design
  ↓
Optimization
  ↓
Possible Revision
  ↓
Final Output
```

The resulting onboarding recommendation is then returned to the interface.

---

# Option B: Run from the Command Line

The project can also be used without the web interface.

Run:

```bash
npm run generate
```

You will see an interactive prompt:

```text
Describe your onboarding flow →
```

Example:

```text
High-volume employee onboarding for warehouse workers with Aadhaar verification
```

The system will run the complete agent pipeline and print the generated report.

Type:

```text
exit
```

to quit.

---

## Generate directly from a command

You can also provide the problem statement directly:

```bash
node src/index.js "Delivery partner onboarding with Aadhaar KYC"
```

Other example prompts:

```text
Shipper self-onboarding for B2B logistics with GST
```

```text
High-volume employee onboarding for warehouse workers
```

```text
Transporter onboarding with fleet and lane setup
```

---

# What happens after you submit a prompt?

## Step 1: Research

The Research Agent receives the problem statement and searches the shared knowledge for relevant precedents, patterns, guidelines, and insights.

It builds the context for the problem.

---

## Step 2: Flow Architecture

The research output is handed to the Flow Architect.

The agent proposes the onboarding structure and determines how the journey should be divided.

---

## Step 3: Interaction Design

The proposed flow is handed to the Interaction Agent.

The agent defines how users should interact with each stage and evaluates appropriate input and UI patterns.

---

## Step 4: Optimization

The complete proposal is reviewed by the Optimization Agent.

The agent checks whether the flow follows the documented knowledge and identifies potential improvements.

---

## Step 5: Feedback Loop

If the Optimization Agent identifies architectural issues, it can send feedback back to the Flow Architect.

The system then:

```text
Revises Flow
     ↓
Regenerates Interaction Logic
     ↓
Runs Optimization Again
```

The current pipeline supports up to two feedback iterations before returning the final result.

---

## Step 6: Output

The final result contains four major layers:

```text
Research
Flow
Interaction
Optimization
```

The CLI also saves the complete structured result as JSON inside:

```text
/output/
```

Files are timestamped automatically.

Example:

```text
output/result-2026-07-20T10-30-00.json
```

This makes outputs reusable for documentation, evaluation, or future prototyping.

---

# API Usage

The web prototype exposes:

```text
POST /api/generate
```

Example request body:

```json
{
  "prompt": "Create candidate self-onboarding for warehouse workers",
  "fields": {
    "userType": "Warehouse candidate",
    "onboardingMode": "Self onboarding",
    "governmentIds": "Aadhaar, PAN",
    "volume": "500+ per day",
    "firstValueMoment": "Candidate is ready to join",
    "constraints": "Low digital literacy and poor connectivity"
  }
}
```

The API enriches the prompt with this context before passing it through the multi-agent pipeline.

---

# Adding New Knowledge

The system is designed so that its knowledge base can evolve.

## Add a new onboarding flow

Update:

```text
data/onboarding_flows.json
```

Document:

* Platform
* User type
* Onboarding mode
* Steps
* Fields
* Branching
* Verification
* Known pain points
* Operational context

---

## Add a recurring UX pattern

Update:

```text
data/patterns.json
```

Use this when the same interaction or system behavior appears across multiple onboarding journeys.

---

## Add a design rule

Update:

```text
data/guidelines.json
```

Guidelines should be reusable rules rather than product-specific opinions.

For example:

```text
If a verified source already provides a user's name and date of birth, do not ask the user to manually enter the same information again.
```

---

## Add a cross-product learning

Update:

```text
data/insights.json
```

Insights should explain a broader lesson supported by observed flows or research.

As the datasets grow, the system gains a richer organizational memory for onboarding decisions.

---

# Example Use Case

Imagine a designer receives this requirement:

> Design self-onboarding for 500 warehouse candidates per day. Candidates need Aadhaar verification, employment details, education details, and bank information.

Instead of immediately producing one long form, the system can reason across existing knowledge.

It may identify that:

* Aadhaar data can reduce manual entry
* Employment and education details may not need to block initial onboarding
* High-volume onboarding requires minimizing interaction time
* Low-literacy users require simpler interaction patterns
* Some information can be progressively collected after the candidate reaches the first meaningful completion state

The result is not simply a generated UI.

It is a **reasoned onboarding recommendation grounded in accumulated design knowledge**.

---

# Design Philosophy

The project is built around one principle:

> **Do not make every designer solve the same onboarding problem from zero.**

Research, production learnings, failed implementations, UX patterns, and operational insights should become reusable organizational knowledge.

The goal of this system is not to replace designers.

It gives designers a stronger starting point by helping them:

* Learn from previous flows
* Maintain consistency
* Catch avoidable UX issues early
* Make decisions grounded in evidence
* Reduce repetitive design work
* Preserve design intent across teams

---

# Tarmac Design System

The repository also contains initial setup work for integrating the Tarmac Design System.

Currently:

* Tarmac theme data is available
* MCP configuration exists for component discovery and prop/usage lookup

Full component integration requires migration of the current vanilla JavaScript/CSS prototype to React + Tailwind.

See:

```text
TARMAC-SETUP.md
```

for the current integration status and next steps.

---

# Current Status

This repository is an exploratory working prototype demonstrating:

* Structured UX knowledge as AI context
* Specialized agent roles
* Agent-to-agent handoffs
* Shared knowledge
* Feedback loops
* Automated onboarding recommendations
* Web and CLI interfaces

Future iterations could extend the system with:

* LLM-backed reasoning
* Retrieval over larger research repositories
* Direct design-system component generation
* Figma integration
* Compliance rule validation
* Human approval checkpoints
* Learning from accepted/rejected recommendations
* Production analytics feeding insights back into the knowledge base

---

## Built as an exploration of AI-first UX workflows

The larger question behind this project is simple:

**What happens when design knowledge stops living across scattered files, individual memories, and old Figma screens, and starts becoming an active system that designers can reason with?**
