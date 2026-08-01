# Antigravity MCP: BigQuery Release Notes Tracker

An elegant, real-time dashboard that fetches, parses, and formats Google Cloud BigQuery release notes. Built during **Day 2 of Google's "5-Day AI Agents: Intensive Vibe Coding Course"**, this project highlights core concepts of **Agent-Human Pair Programming (Vibe Coding)**, **Model Context Protocol (MCP)**, and the **Antigravity CLI**.

---

## 🎓 Day 2 Course Learnings & AI Agent Concepts

This repository serves as a practical implementation of the concepts covered in Day 2 of the course:

### 1. Antigravity CLI & Agentic Workflows
* **Autonomous Execution**: Using the Antigravity CLI to create, run, and modify codebases interactively.
* **Environment Diagnostics**: Utilizing command-line tools to monitor system and package states dynamically.
* **Agentic Workspaces**: Managing workspace scopes, using tools for file modifications, and running background developer tasks.

### 2. Model Context Protocol (MCP) & Tool Interoperability
* **Interoperability**: Understanding how MCP decouples LLMs from client tools. We used standard protocol structures to call local and network tools.
* **Context-Driven Development**: Combining prompt engineering, system guidelines, and structured tools to pair-program the app logic.
* **Custom MCP Integration**: Demonstrating how agents can read file systems, parse formats, and query documentation using external tools like `developer-knowledge-mcp`.

---

## 🚀 Key App Features

* **Real-Time Feed Aggregation**: Connects to the official Google Cloud BigQuery RSS/Atom XML feed.
* **Server-Side Caching**: Uses a Flask-based backend proxy with a 10-minute cache to bypass CORS and improve performance.
* **Deconstructed Updates**: Splits combined daily release notes (which group multiple updates) into individual, categorizable cards.
* **Live Search & Filters**: Instant client-side search by keyword, update type (*Feature, Fix, Change, Deprecated*), or date.
* **Smart Tweet Composer**: Drafts customized tweets for updates, handling character limits by automatically truncating descriptions.
* **Rich Glassmorphic UI**: Implemented with a custom dark-slate layout, CSS variables, and clean SVG icons.

---

## 🛠️ Technology Stack

* **Backend**: Python 3.x, Flask (Development Server)
* **Frontend**: Vanilla HTML5, CSS3 Grid/Flex design system, ES6 JavaScript (DOMParser)
* **Integrations**: MCP Servers (`developer-knowledge-mcp`), GitHub CLI (`gh`)

---

## 📁 Project Structure

```text
├── app.py                 # Flask server, Atom XML fetcher & caching layer
├── templates/
│   └── index.html         # Main app shell, header layout, and tweet composer modal
├── static/
│   ├── style.css          # Custom responsive dark-slate design system
│   └── script.js          # REST API integration, sub-parsing engine, and UI handlers
├── .gitignore             # Config to ignore venv, pycache, and OS files
└── README.md              # Documentation of project features and learnings
```

---

## ⚙️ Setup and Installation

### Prerequisites
* Python 3.10 or higher
* Git

### Step 1: Clone the Repository
```bash
git clone https://github.com/raj0608/antigravity-mcp-bigquery-tracker.git
cd antigravity-mcp-bigquery-tracker
```

### Step 2: Set Up Virtual Environment & Dependencies
```bash
python3 -m venv venv
source venv/bin/activate
pip install flask
```

### Step 3: Run the App
```bash
python app.py
```
Open **[http://127.0.0.1:5001](http://127.0.0.1:5001)** in your browser.
