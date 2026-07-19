// BigQuery Release Notes Tracker JavaScript

let allReleaseNotes = [];
let searchQuery = '';
let activeTag = 'all';
let currentlySelectedUpdate = null; // for modal caching

// DOM Elements
const feedContainer = document.getElementById('feed-container');
const loadingState = document.getElementById('loading-state');
const emptyState = document.getElementById('empty-state');
const refreshBtn = document.getElementById('refresh-btn');
const spinnerIcon = document.getElementById('spinner-icon');
const statusBadge = document.getElementById('status-badge');
const searchInput = document.getElementById('search-input');
const clearSearchBtn = document.getElementById('clear-search');
const resetFiltersBtn = document.getElementById('reset-filters-btn');
const tagFilters = document.querySelectorAll('.tag-filter');

// Statistics DOM
const totalCountEl = document.getElementById('stat-total-count');
const featuresCountEl = document.getElementById('stat-features-count');
const fixesCountEl = document.getElementById('stat-fixes-count');

// Modal DOM
const tweetModal = document.getElementById('tweet-modal');
const closeModalBtn = document.getElementById('close-modal');
const cancelTweetBtn = document.getElementById('cancel-tweet');
const shareTweetBtn = document.getElementById('share-tweet-btn');
const tweetTextarea = document.getElementById('tweet-textarea');
const charCountEl = document.getElementById('char-count');
const modalUpdateType = document.getElementById('modal-update-type');
const modalUpdateDate = document.getElementById('modal-update-date');
const modalUpdateSnippet = document.getElementById('modal-update-snippet');

// Initialize App
document.addEventListener('DOMContentLoaded', () => {
    init();
});

function init() {
    // Event Listeners
    refreshBtn.addEventListener('click', () => fetchReleaseNotes(true));
    searchInput.addEventListener('input', handleSearchInput);
    clearSearchBtn.addEventListener('click', clearSearch);
    resetFiltersBtn.addEventListener('click', resetFilters);
    
    // Tag Filters Event Listeners
    tagFilters.forEach(button => {
        button.addEventListener('click', (e) => {
            tagFilters.forEach(btn => btn.classList.remove('active'));
            e.target.classList.add('active');
            activeTag = e.target.getAttribute('data-type');
            renderReleaseNotes();
        });
    });

    // Modal Event Listeners
    closeModalBtn.addEventListener('click', closeTweetModal);
    cancelTweetBtn.addEventListener('click', closeTweetModal);
    shareTweetBtn.addEventListener('click', shareOnX);
    tweetTextarea.addEventListener('input', handleTweetInput);
    
    // Close modal on background click
    tweetModal.addEventListener('click', (e) => {
        if (e.target === tweetModal) {
            closeTweetModal();
        }
    });

    // Close modal on Escape key
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && tweetModal.style.display !== 'none') {
            closeTweetModal();
        }
    });

    // Initial Fetch
    fetchReleaseNotes(false);
}

// Fetch notes from Flask API
async function fetchReleaseNotes(forceRefresh = false) {
    // Set UI to loading
    setLoadingState(true);
    updateStatusBadge('loading', 'Fetching...');

    try {
        const url = `/api/release-notes${forceRefresh ? '?refresh=true' : ''}`;
        const response = await fetch(url);
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const result = await response.json();
        
        if (result.status === 'success') {
            allReleaseNotes = result.data;
            
            // Update status badge
            if (result.cached) {
                updateStatusBadge('cached', 'Cached Data');
            } else {
                updateStatusBadge('live', 'Up to Date');
            }
            
            // Render Notes
            renderReleaseNotes();
            showToast(forceRefresh ? "Feed refreshed successfully!" : "Feed loaded.");
        } else {
            throw new Error(result.message || 'Unknown server error');
        }
    } catch (error) {
        console.error('Failed to fetch release notes:', error);
        updateStatusBadge('cached', 'Fetch Failed');
        showToast(`Error: Unable to fetch latest release notes`, true);
        
        // Render whatever we have in memory, or if empty show error
        if (allReleaseNotes.length === 0) {
            feedContainer.innerHTML = '';
            emptyState.style.display = 'flex';
            emptyState.querySelector('h3').textContent = 'Error Loading Feed';
            emptyState.querySelector('p').textContent = error.message;
        }
    } finally {
        setLoadingState(false);
    }
}

// Set Loading UI state
function setLoadingState(isLoading) {
    if (isLoading) {
        loadingState.style.display = 'flex';
        feedContainer.style.display = 'none';
        emptyState.style.display = 'none';
        refreshBtn.disabled = true;
        spinnerIcon.classList.add('spinning');
    } else {
        loadingState.style.display = 'none';
        refreshBtn.disabled = false;
        spinnerIcon.classList.remove('spinning');
    }
}

// Update Status Badge UI
function updateStatusBadge(state, text) {
    statusBadge.className = 'status-badge ' + state;
    statusBadge.querySelector('.status-text').textContent = text;
}

// Parse HTML contents into separate updates
function parseEntryContent(contentHtml) {
    const doc = new DOMParser().parseFromString(contentHtml, 'text/html');
    const updates = [];
    let currentUpdate = null;

    // Retrieve child nodes of body
    doc.body.childNodes.forEach(node => {
        if (node.nodeType === Node.ELEMENT_NODE && node.tagName.toLowerCase() === 'h3') {
            if (currentUpdate) {
                updates.push(currentUpdate);
            }
            currentUpdate = {
                type: node.textContent.trim(),
                elementsHtml: ''
            };
        } else {
            if (currentUpdate) {
                if (node.nodeType === Node.ELEMENT_NODE) {
                    currentUpdate.elementsHtml += node.outerHTML;
                } else if (node.nodeType === Node.TEXT_NODE) {
                    currentUpdate.elementsHtml += node.textContent;
                }
            } else {
                // If text is before any h3, initialize an implicit "General" section
                const text = node.textContent.trim();
                if (text || node.nodeType === Node.ELEMENT_NODE) {
                    currentUpdate = {
                        type: 'General',
                        elementsHtml: node.nodeType === Node.ELEMENT_NODE ? node.outerHTML : node.textContent
                    };
                }
            }
        }
    });

    if (currentUpdate) {
        updates.push(currentUpdate);
    }

    return updates;
}

// Render Release Notes with filters applied
function renderReleaseNotes() {
    feedContainer.innerHTML = '';
    
    let totalUpdatesCount = 0;
    let totalFeaturesCount = 0;
    let totalFixesCount = 0;
    
    let renderedCardsCount = 0;

    // Filter and aggregate all updates
    allReleaseNotes.forEach(entry => {
        // Parse the sub-updates
        const parsedUpdates = parseEntryContent(entry.content);
        
        // Filter sub-updates by tag and search query
        const filteredUpdates = parsedUpdates.filter(update => {
            // Filter by Active Tag
            if (activeTag !== 'all' && update.type.toLowerCase() !== activeTag.toLowerCase()) {
                return false;
            }
            
            // Filter by Search Query
            if (searchQuery) {
                const tempDiv = document.createElement('div');
                tempDiv.innerHTML = update.elementsHtml;
                const plainText = tempDiv.textContent.toLowerCase();
                const typeText = update.type.toLowerCase();
                const dateText = entry.title.toLowerCase();
                const query = searchQuery.toLowerCase();
                
                return plainText.includes(query) || typeText.includes(query) || dateText.includes(query);
            }
            
            return true;
        });

        // Tally statistics
        parsedUpdates.forEach(update => {
            totalUpdatesCount++;
            if (update.type.toLowerCase() === 'feature') totalFeaturesCount++;
            if (update.type.toLowerCase() === 'fix') totalFixesCount++;
        });

        // If this entry has matching updates, render a card
        if (filteredUpdates.length > 0) {
            renderedCardsCount++;
            
            const card = document.createElement('div');
            card.className = 'release-card';
            
            // Card Header
            const header = document.createElement('div');
            header.className = 'card-header';
            
            const titleGroup = document.createElement('div');
            titleGroup.className = 'card-title-group';
            
            const title = document.createElement('h3');
            title.className = 'card-title';
            title.textContent = entry.title;
            
            const date = document.createElement('span');
            date.className = 'card-date';
            
            // Format updated timestamp
            if (entry.updated) {
                try {
                    const parsedDate = new Date(entry.updated);
                    date.textContent = parsedDate.toLocaleDateString(undefined, { 
                        weekday: 'long', 
                        year: 'numeric', 
                        month: 'long', 
                        day: 'numeric' 
                    });
                } catch {
                    date.textContent = entry.updated;
                }
            } else {
                date.textContent = entry.title;
            }
            
            titleGroup.appendChild(title);
            titleGroup.appendChild(date);
            
            const link = document.createElement('a');
            link.className = 'card-link';
            link.href = entry.link || 'https://cloud.google.com/bigquery/docs/release-notes';
            link.target = '_blank';
            link.title = 'Open Official Release Notes';
            link.innerHTML = `
                <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6M15 3h6v6M10 14L21 3" />
                </svg>
            `;
            
            header.appendChild(titleGroup);
            header.appendChild(link);
            card.appendChild(header);
            
            // Card Body (Sub-updates list)
            const updatesList = document.createElement('div');
            updatesList.className = 'update-items-list';
            
            filteredUpdates.forEach(update => {
                const item = document.createElement('div');
                item.className = 'update-item';
                
                // Badge
                const badge = document.createElement('span');
                badge.className = `badge ${update.type.toLowerCase()}`;
                badge.textContent = update.type;
                
                // Description
                const desc = document.createElement('div');
                desc.className = 'update-desc';
                desc.innerHTML = update.elementsHtml;
                
                // Ensure links open in new tab
                desc.querySelectorAll('a').forEach(a => {
                    a.target = '_blank';
                    a.rel = 'noopener noreferrer';
                });
                
                // Footer (Tweet button)
                const footer = document.createElement('div');
                footer.className = 'update-footer';
                
                const tweetBtn = document.createElement('button');
                tweetBtn.className = 'btn-tweet-select';
                tweetBtn.innerHTML = `
                    <svg viewBox="0 0 24 24">
                        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                    </svg>
                    <span>Tweet This</span>
                `;
                
                // On Tweet click, open modal
                tweetBtn.addEventListener('click', () => {
                    openTweetComposer(update, entry.title, entry.link);
                });
                
                footer.appendChild(tweetBtn);
                
                item.appendChild(badge);
                item.appendChild(desc);
                item.appendChild(footer);
                updatesList.appendChild(item);
            });
            
            card.appendChild(updatesList);
            feedContainer.appendChild(card);
        }
    });

    // Update statistics panel
    totalCountEl.textContent = totalUpdatesCount;
    featuresCountEl.textContent = totalFeaturesCount;
    fixesCountEl.textContent = totalFixesCount;

    // Show empty state if no updates rendered
    if (renderedCardsCount === 0) {
        feedContainer.style.display = 'none';
        emptyState.style.display = 'flex';
    } else {
        feedContainer.style.display = 'flex';
        emptyState.style.display = 'none';
    }
}

// Handle Search Query Input
function handleSearchInput(e) {
    searchQuery = e.target.value;
    
    if (searchQuery) {
        clearSearchBtn.style.display = 'block';
    } else {
        clearSearchBtn.style.display = 'none';
    }
    
    renderReleaseNotes();
}

// Clear Search Input
function clearSearch() {
    searchInput.value = '';
    searchQuery = '';
    clearSearchBtn.style.display = 'none';
    renderReleaseNotes();
    searchInput.focus();
}

// Reset all filters
function resetFilters() {
    searchInput.value = '';
    searchQuery = '';
    clearSearchBtn.style.display = 'none';
    activeTag = 'all';
    
    tagFilters.forEach(btn => {
        if (btn.getAttribute('data-type') === 'all') {
            btn.classList.add('active');
        } else {
            btn.classList.remove('active');
        }
    });
    
    renderReleaseNotes();
}

// Open Tweet Modal with custom pre-filled content
function openTweetComposer(update, dateStr, link) {
    currentlySelectedUpdate = { update, dateStr, link };
    
    // Extract plain text from update HTML description
    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = update.elementsHtml;
    
    // Clean up code block texts slightly for readable tweets
    tempDiv.querySelectorAll('code').forEach(code => {
        code.textContent = `\`${code.textContent}\``;
    });
    
    let plainText = tempDiv.textContent.trim()
        .replace(/\s+/g, ' ') // collapse whitespaces
        .substring(0, 500);   // fetch initial chunk
        
    // Build preloaded text
    // Format: 🚀 #BigQuery Update ({date}):\n\n[{Type}] {text}\n\n{link}
    const prefix = `🚀 #BigQuery Update (${dateStr}):\n\n[${update.type}] `;
    const suffix = `\n\nLink: ${link}`;
    
    // Calculate length details
    const totalMax = 280;
    const overhead = prefix.length + suffix.length;
    const maxTextLen = totalMax - overhead - 3; // 3 chars for "..."
    
    let textToInclude = plainText;
    if (plainText.length > maxTextLen) {
        textToInclude = plainText.substring(0, maxTextLen) + '...';
    }
    
    const defaultTweet = `${prefix}${textToInclude}${suffix}`;
    
    // Update modal DOM elements
    modalUpdateType.className = `badge ${update.type.toLowerCase()}`;
    modalUpdateType.textContent = update.type;
    modalUpdateDate.textContent = dateStr;
    
    // Set snippet preview
    modalUpdateSnippet.textContent = plainText;
    
    // Populate textarea and trigger count check
    tweetTextarea.value = defaultTweet;
    handleTweetInput();
    
    // Open Modal
    tweetModal.style.display = 'flex';
    setTimeout(() => {
        tweetModal.classList.add('open');
        tweetTextarea.focus();
        // Set cursor to start or selection
        tweetTextarea.setSelectionRange(prefix.length, prefix.length + textToInclude.length);
    }, 10);
}

// Close Tweet Modal
function closeTweetModal() {
    tweetModal.classList.remove('open');
    setTimeout(() => {
        tweetModal.style.display = 'none';
        currentlySelectedUpdate = null;
    }, 250);
}

// Handle Tweet Input & Character counting
function handleTweetInput() {
    const text = tweetTextarea.value;
    const len = text.length;
    charCountEl.textContent = len;
    
    // Visual indicators based on limit
    charCountEl.className = '';
    if (len >= 280) {
        charCountEl.classList.add('error');
        shareTweetBtn.disabled = true;
    } else if (len >= 250) {
        charCountEl.classList.add('warning');
        shareTweetBtn.disabled = false;
    } else {
        shareTweetBtn.disabled = false;
    }
}

// Open X share intent
function shareOnX() {
    const text = tweetTextarea.value;
    if (text.length > 280) {
        showToast("Tweet exceeds the 280-character limit!", true);
        return;
    }
    
    const xUrl = `https://x.com/intent/tweet?text=${encodeURIComponent(text)}`;
    window.open(xUrl, '_blank', 'width=550,height=420,referrerpolicy=no-referrer');
    
    closeTweetModal();
    showToast("Opening X (Twitter) share composer...");
}

// Show Custom Toast notification
function showToast(message, isError = false) {
    const toast = document.getElementById('toast');
    const toastMsg = document.getElementById('toast-message');
    
    toastMsg.textContent = message;
    toast.className = 'toast';
    if (isError) {
        toast.style.borderLeftColor = 'var(--color-fix)';
    } else {
        toast.style.borderLeftColor = 'var(--primary)';
    }
    
    toast.style.display = 'block';
    
    // Auto hide after 3 seconds
    if (window.toastTimeout) {
        clearTimeout(window.toastTimeout);
    }
    
    window.toastTimeout = setTimeout(() => {
        toast.style.display = 'none';
    }, 3000);
}
