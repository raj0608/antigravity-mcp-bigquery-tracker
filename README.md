# BigQuery Release Notes Tracker

A sleek, responsive, and modern web application that fetches, parses, and formats Google Cloud BigQuery release notes in real time. The app comes equipped with category tagging, statistics, a search engine, and a custom-built Twitter/X draft composer to share updates in one click.

---

## 🚀 Key Features

* **Real-Time Feed Aggregation**: Automatically connects to the official Google Cloud BigQuery RSS/Atom XML feed.
* **Server-Side Proxy & Caching**: Bypasses browser CORS restrictions by proxying requests. Includes a smart 10-minute in-memory cache to keep page loads fast and minimize rate limiting.
* **Dynamic Content Deconstruction**: Automatically splits combined daily release notes (which can aggregate multiple features, fixes, or security announcements) into separate, categorizable items.
* **Filter & Search Engine**: Real-time client-side search across all updates by keyword, update type, or date.
* **Smart Tweet Composer**: Pre-formats a custom tweet draft based on the selected update. Automatically handles Twitter's 280-character limit by dynamically truncating descriptions while accounting for permanent elements (link, date, header tags, and hashtags).
* **Rich Dark-Slate UI**: Built with responsive layouts, CSS variables, glassmorphic card design, custom scrollbars, and micro-animations.

---

## 🛠️ Technology Stack

* **Backend**: Python 3.x, Flask (Development Server)
* **Frontend**: Vanilla HTML5, Vanilla CSS3 (Custom Grid/Flex design system), Vanilla JavaScript (ES6, DOMParser)
* **Icons**: Hand-crafted custom SVG vectors

---

## 📁 Project Structure

```text
├── app.py                 # Flask server, Atom XML fetcher & caching layer
├── templates/
│   └── index.html         # Main app shell, header layout, and tweet composer modal
├── static/
│   ├── style.css          # Custom responsive dark-slate design system
│   └── script.js          # REST API integration, sub-parsing engine, and UI handlers
├── .gitignore             # Config to ignore venv, pycache, and bytecode files
└── README.md              # Technical documentation and guides
```

---

## ⚙️ Setup and Installation

### Prerequisites
* Python 3.10 or higher
* Pip (Python package installer)

### Step 1: Clone or Navigate to the Directory
Ensure you are in the project root directory:
```bash
cd "/Users/rohanraj/Google AI Studio x Kaggle AI Agent course/agy-cli-projects"
```

### Step 2: Set Up the Virtual Environment
Create and activate a virtual environment to manage dependencies locally:
```bash
# Create the virtual environment
python3 -m venv venv

# Activate it
source venv/bin/activate
```

### Step 3: Install Flask
Install Flask into the active virtual environment:
```bash
pip install flask
```

### Step 4: Run the Application
Start the development server:
```bash
python app.py
```
By default, the server will spin up on port **5001**.

### Step 5: Access the Web App
Open your browser and navigate to:
👉 **[http://127.0.0.1:5001](http://127.0.0.1:5001)**

---

## 🔄 How the Flow Works

```mermaid
sequenceDiagram
    autonumber
    actor User
    participant Browser as Browser (Client-side)
    participant Flask as Flask Server (Server-side)
    participant Google as Google Cloud Feed
    participant Twitter as X/Twitter

    User->>Browser: Open http://127.0.0.1:5001
    Browser->>Flask: GET /
    Flask-->>Browser: Return index.html, style.css, script.js
    
    Note over Browser: Page loads loading spinner
    Browser->>Flask: GET /api/release-notes
    
    alt Cache is valid (less than 10 mins old)
        Flask-->>Browser: Return cached JSON list of release notes
    else Cache expired or manual refresh requested
        Flask->>Google: Fetch BigQuery Release Notes XML
        Google-->>Flask: Return XML Feed Content
        Flask->>Flask: Parse XML to JSON & Update Cache
        Flask-->>Browser: Return fresh JSON list + "cached: false" status
    end

    Note over Browser: Parse HTML blocks into sub-updates<br/>Render cards & calculate stats
    Browser-->>User: Show populated updates dashboard

    User->>Browser: Click "Tweet This" on a specific update card
    Note over Browser: Calculate char limit overhead<br/>Draft tweet and open composer modal
    Browser-->>User: Present editable tweet dialog (e.g., 220/280 chars)

    User->>Browser: Click "Post on X"
    Browser->>Twitter: Open X Web Intent URL in new tab<br/>(https://x.com/intent/tweet?text=...)
```

---

## 🔌 API Endpoints

### `GET /api/release-notes`
Fetches the parsed JSON list of release notes.

* **Query Parameters**:
  * `refresh` *(boolean, optional)*: Set to `true` to force a cache bypass and fetch a fresh copy of the feed. Example: `/api/release-notes?refresh=true`.

* **Response Format**:
```json
{
  "status": "success",
  "count": 30,
  "cached": true,
  "data": [
    {
      "id": "tag:google.com,2016:bigquery-release-notes#July_15_2026",
      "title": "July 15, 2026",
      "updated": "2026-07-15T00:00:00-07:00",
      "link": "https://docs.cloud.google.com/bigquery/docs/release-notes#July_15_2026",
      "content": "<h3>Feature</h3>\n<p>BigQuery supports <a href=\"...\">data governance tags</a>...</p>"
    }
  ]
}
```
