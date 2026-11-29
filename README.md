# BizGrow-AI
Strategic Business Analyst also called BizGrow AI : Business Analysis Pipeline (self paced project)

📌 Project Overview
------------------
BizGrow AI is a multi-agent operational decision-support system designed for a small retail fashion boutique. The goal is to solve the "silo problem"—where HR, Finance, and IT operate without shared visibility, leading to untracked risks and misallocated resources.

This workflow (Business Analysis Pipeline) acts as the "Brain" of the system. It takes raw operational pain points, processes them through a two-agent AI pipeline, and generates a risk-assessed, governed, and fully funded cross-departmental execution plan.

🧠 The Architecture (Two-Agent Pipeline)
------------------
Unlike a single-prompt AI wrapper, this workflow uses a multi-agent architecture to mirror a real Business Analysis team:

Agent 1 (The Designer): Analyzes the pain point and drafts a structured User Story, Acceptance Criteria, MoSCoW priority, and Effort Estimate.

Agent 2 (The Critic): Acts as a Devil's Advocate. It reviews the draft, identifies strategic risks, calculates the "Cost of Doing Nothing," and issues a final Verdict (Approve/Revise/Reject).

🔄 The "Domino Effect" (Cross-Departmental Execution)
------------------
Once a requirement is approved, this WF does not just write a document. It acts as an orchestrator by writing task rows into a shared Google Sheets database, which acts as a message bus for downstream workflows:

1. For IT / Delivery department: Creates linked Epics and Stories in Jira Cloud (with Story Points).

2. For HR: Logs a coaching task in StaffPerformance for the specific employee involved.

3. Finance: Routes a budget request to the Campaigns ledger.

4. L&D: Flags a skill gap in Training_In for curriculum design.

🛠️ Tech Stack
-------------------
Orchestration: n8n (Self-hosted via Docker)

AI Engine: Ollama (Local gemma2:2b model)

Database: Google Sheets (Relational schema / message bus)

Project Management: Jira Cloud (REST API)

Diagramming: Mermaid.js (UML Sequence) / Graphviz (Process Flow)

Dashboarding: Looker Studio

⚙️ Key Nodes & Logic
------------------

Trigger: Google Sheets Trigger (Row Added)

LLM Nodes: Basic LLM Chain (Ollama Chat Model)

Parser/Guardrails: Custom JavaScript in Code Nodes to enforce strict RACI matrices and clean AI hallucinations.

Jira Integration: Native Jira Software nodes (Create Epic -> Create Story -> Update Story with Parent Key & Story Points).

Conditional Logic: If node to ensure Customer (E005) pain points do not trigger staff training tasks.

🚧 Engineering Challenges & Solutions
------------------
Small Model Reliability: The local gemma2:2b model frequently hallucinated RACI roles and outputted malformed JSON. I wrote strict JavaScript parsing logic inside the Parse Agent 1 Output node to clean JSON artifacts, strip unwanted pipes, and enforce a hardcoded RACI business matrix (e.g., E001 = Accountable, E002 = Responsible).

Jira API Limitations: The native n8n Jira node failed to link the Story to its Parent Epic in team-managed projects. I solved this by separating the creation and linking steps—creating the Epic first, then updating the Story with the Parent Key in a subsequent update node.

📁 Repository Structure
------------------

/BizGrow-AI-Workflow
│
├── README.md
├── /workflows
│   └── WF01 — BA Pipeline_Final.json  (n8n exported workflow)
├── /prompts
│   ├── agent_1_designer.txt
│   └── agent_2_critic.txt
├── /code_nodes
│   ├── parse_agent_1_output.js
│   └── parse_agent_2_output.js
└── /diagrams
    └── mermaid_sequence_diagram.md - this uses another json which is not mandatory [WF-Process Diagrams_final]

Make sure XL is ready in shared drive. 
 ------------
    details are given in Google workbook . Sheets must be ready with all tabs. all tabs/worksheet should have column headers.
    Only 2 worksheets - Employee and Requirements tabs must be updated with data as menetioned in google sheets. Ai will update the remaining columns
    
🚀 How to Import and Run
------------------
Ensure n8n is running (Local Docker). Docker is installed and engine running
Ensure Ollama is running with gemma2:2b pulled. 
Run in command prompt appliation : docker run -it --rm --name n8n -p 5678:5678 -v n8n_data:/home/node/.n8n docker.n8n.io/n8nio/n8n

Import the WF01 — BA Pipeline_Final.json file into your n8n instance.
Configure Google sheet by putting it in shared drive and make it public. What to add in google sheet is given belpw
Configure your Google Service Account credentials.
Configure your Jira Cloud API credentials.
 add a new row to the Requirements tab in Google Sheet. Also update employees tab.
 Activate the workflow of n8n -WF01 — BA Pipeline_Final.json

📈 The "Wow Factor
------------------
This project demonstrates that with proper guardrails, a lightweight local LLM can be used for enterprise-grade reasoning and governance. It shifts AI from being a "text generator" to a "strategic orchestrator."
