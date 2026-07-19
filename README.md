# BigQuery Release Notes Tracker

A sleek, modern web application that fetches, parses, and displays the latest Google Cloud BigQuery Release Notes in real time. It features advanced keyword filtering, category breakdown, statistics, and a custom built-in Twitter/X Tweet Composer to share specific updates in one click.

## Features

- **Real-Time Feed Integration**: Fetches and parses the official BigQuery Atom release notes XML feed.
- **Smart In-Memory Caching**: Bypasses rate limits and improves speed, while allowing instant manual refreshes.
- **Category Badge Classification**: Auto-classifies and styles updates into badges like `Feature`, `Fix`, `Announcement`, `Security`, `Change`, and `Deprecated`.
- **Search & Filters**: Instant full-text search across all release entries and filter updates by their type.
- **Interactive Tweet Composer**: Select any specific release note update to pre-fill a polished tweet summary within Twitter's 280-character limit, complete with a character counter, custom editor, and dynamic sharing intents.
- **Beautiful Slate Dark Aesthetics**: Styled with Inter and Plus Jakarta Sans fonts, micro-animations, glassmorphic cards, and neon accents.

## Tech Stack

- **Backend**: Python 3, Flask
- **Frontend**: Vanilla HTML5, Vanilla CSS3 (Custom design system), Vanilla JavaScript (ES6)

## Setup & Running the Application

1. **Navigate to the Project Directory** (if not already there):
   ```bash
   cd "/Users/rohanraj/Google AI Studio x Kaggle AI Agent course/agy-cli-projects"
   ```

2. **Activate the Virtual Environment**:
   ```bash
   source venv/bin/activate
   ```

3. **Install Dependencies** (if needed):
   ```bash
   pip install flask
   ```

4. **Run the Flask Application**:
   ```bash
   python app.py
   ```

5. **Open in Browser**:
   Navigate to [http://127.0.0.1:5001](http://127.0.0.1:5001) in your browser.

## Project Structure

- [app.py](file:///Users/rohanraj/Google%20AI%20Studio%20x%20Kaggle%20AI%20Agent%20course/agy-cli-projects/app.py): The Flask application backend, feed fetcher, parser, and caching logic.
- [templates/index.html](file:///Users/rohanraj/Google%20AI%20Studio%20x%20Kaggle%20AI%20Agent%20course/agy-cli-projects/templates/index.html): The layout, HTML framework, modal dialogs, and embedded SVG icons.
- [static/style.css](file:///Users/rohanraj/Google%20AI%20Studio%20x%20Kaggle%20AI%20Agent%20course/agy-cli-projects/static/style.css): Custom dark-slate theme styling, transitions, responsive layout, scrollbars, and buttons.
- [static/script.js](file:///Users/rohanraj/Google%20AI%20Studio%20x%20Kaggle%20AI%20Agent%20course/agy-cli-projects/static/script.js): AJAX polling, DOM parser, category classifier, character counting, search events, and Twitter intents.
