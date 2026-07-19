from flask import Flask, jsonify, render_template, request
import urllib.request
import xml.etree.ElementTree as ET
import time
import os

app = Flask(__name__)

FEED_URL = "https://docs.cloud.google.com/feeds/bigquery-release-notes.xml"

# In-memory cache for feed data
_cache = {
    "data": None,
    "timestamp": 0
}
CACHE_DURATION = 600  # 10 minutes cache

def fetch_feed_data(force=False):
    current_time = time.time()
    if not force and _cache["data"] is not None and (current_time - _cache["timestamp"] < CACHE_DURATION):
        return _cache["data"]

    try:
        # Add user agent to mimic browser request to avoid potential blocks
        req = urllib.request.Request(
            FEED_URL, 
            headers={'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'}
        )
        with urllib.request.urlopen(req, timeout=10) as response:
            xml_data = response.read()
        
        root = ET.fromstring(xml_data)
        ns = {'atom': 'http://www.w3.org/2005/Atom'}
        
        entries = root.findall('atom:entry', ns)
        parsed_entries = []
        
        for entry in entries:
            entry_id = entry.find('atom:id', ns)
            title = entry.find('atom:title', ns)
            updated = entry.find('atom:updated', ns)
            content = entry.find('atom:content', ns)
            link = entry.find('atom:link', ns)
            
            parsed_entries.append({
                "id": entry_id.text if entry_id is not None else "",
                "title": title.text if title is not None else "Unknown Date",
                "updated": updated.text if updated is not None else "",
                "link": link.attrib.get('href') if link is not None else "",
                "content": content.text if content is not None else ""
            })
            
        _cache["data"] = parsed_entries
        _cache["timestamp"] = current_time
        return parsed_entries
    except Exception as e:
        print(f"Error fetching feed: {e}")
        # Return stale cache if available, else re-raise
        if _cache["data"] is not None:
            return _cache["data"]
        raise e

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/api/release-notes')
def get_release_notes():
    force_refresh = request.args.get('refresh', 'false').lower() == 'true'
    try:
        data = fetch_feed_data(force=force_refresh)
        return jsonify({
            "status": "success",
            "count": len(data),
            "data": data,
            "cached": not force_refresh and (time.time() - _cache["timestamp"] > 1)
        })
    except Exception as e:
        return jsonify({
            "status": "error",
            "message": str(e)
        }), 500

if __name__ == '__main__':
    # Run the application
    app.run(debug=True, host='0.0.0.0', port=5001)
