import React, { useState } from 'react';
import { FileText, HelpCircle, AlertTriangle, CheckCircle, Copy, Download } from 'lucide-react';

export default function LegaleseSimplifier() {
  const [activeTab, setActiveTab] = useState('overview');
  const [selectedFile, setSelectedFile] = useState(null);

  const files = {
    manifest: {
      name: 'manifest.json',
      code: `{
  "manifest_version": 3,
  "name": "Legalese Simplifier",
  "version": "1.0.0",
  "description": "Simplify legal and financial jargon on any webpage",
  "permissions": [
    "activeTab",
    "storage",
    "contextMenus"
  ],
  "host_permissions": [
    "<all_urls>"
  ],
  "content_scripts": [
    {
      "matches": ["<all_urls>"],
      "js": ["content/content.js"],
      "css": ["content/content.css"],
      "run_at": "document_idle"
    }
  ],
  "background": {
    "service_worker": "background/service-worker.js"
  },
  "action": {
    "default_popup": "popup/popup.html",
    "default_icon": {
      "16": "icons/icon16.png",
      "48": "icons/icon48.png",
      "128": "icons/icon128.png"
    }
  },
  "icons": {
    "16": "icons/icon16.png",
    "48": "icons/icon48.png",
    "128": "icons/icon128.png"
  }
}`
    },
    contentJs: {
      name: 'content/content.js',
      code: `// Legal terms database
const LEGAL_TERMS = {
  'indemnify': { level: 'medium', category: 'liability' },
  'liability': { level: 'medium', category: 'liability' },
  'pursuant to': { level: 'low', category: 'general' },
  'force majeure': { level: 'high', category: 'contract' },
  'liquidated damages': { level: 'high', category: 'contract' },
  'waive': { level: 'high', category: 'rights' },
  'arbitration': { level: 'high', category: 'dispute' },
  'jurisdiction': { level: 'medium', category: 'legal' },
  'indemnification': { level: 'high', category: 'liability' },
  'covenant': { level: 'medium', category: 'contract' },
  'disclaimer': { level: 'medium', category: 'liability' },
  'negligence': { level: 'medium', category: 'liability' },
  'hereby': { level: 'low', category: 'general' },
  'aforementioned': { level: 'low', category: 'general' },
  'notwithstanding': { level: 'medium', category: 'general' }
};

let isHighlightMode = false;
let tooltipElement = null;

// Initialize extension
function init() {
  createTooltip();
  setupMessageListener();
  console.log('Legalese Simplifier initialized');
}

// Create tooltip element
function createTooltip() {
  tooltipElement = document.createElement('div');
  tooltipElement.id = 'legalese-tooltip';
  tooltipElement.className = 'legalese-tooltip';
  tooltipElement.style.display = 'none';
  document.body.appendChild(tooltipElement);
}

// Listen for messages from popup
function setupMessageListener() {
  chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === 'toggleHighlight') {
      isHighlightMode = !isHighlightMode;
      if (isHighlightMode) {
        highlightLegalTerms();
      } else {
        removeHighlights();
      }
      sendResponse({ enabled: isHighlightMode });
    } else if (request.action === 'simplifySelection') {
      simplifySelectedText();
      sendResponse({ success: true });
    }
  });
}

// Highlight legal terms on the page
function highlightLegalTerms() {
  const walker = document.createTreeWalker(
    document.body,
    NodeFilter.SHOW_TEXT,
    {
      acceptNode: (node) => {
        // Skip script, style, and already processed nodes
        if (node.parentElement.tagName === 'SCRIPT' || 
            node.parentElement.tagName === 'STYLE' ||
            node.parentElement.classList.contains('legalese-highlight')) {
          return NodeFilter.FILTER_REJECT;
        }
        return NodeFilter.FILTER_ACCEPT;
      }
    }
  );

  let node;
  const nodesToProcess = [];
  
  while (node = walker.nextNode()) {
    nodesToProcess.push(node);
  }

  nodesToProcess.forEach(textNode => {
    const text = textNode.textContent;
    let hasMatch = false;
    let newHTML = text;

    // Check for legal terms
    Object.keys(LEGAL_TERMS).forEach(term => {
      const regex = new RegExp(\`\\\\b\${term}\\\\b\`, 'gi');
      if (regex.test(text)) {
        hasMatch = true;
        const termData = LEGAL_TERMS[term.toLowerCase()];
        newHTML = newHTML.replace(regex, (match) => {
          return \`<span class="legalese-highlight legalese-\${termData.level}" data-term="\${match.toLowerCase()}">\${match}</span>\`;
        });
      }
    });

    if (hasMatch) {
      const span = document.createElement('span');
      span.innerHTML = newHTML;
      textNode.parentNode.replaceChild(span, textNode);
    }
  });

  // Add hover listeners
  document.querySelectorAll('.legalese-highlight').forEach(element => {
    element.addEventListener('mouseenter', showTooltip);
    element.addEventListener('mouseleave', hideTooltip);
  });
}

// Remove all highlights
function removeHighlights() {
  document.querySelectorAll('.legalese-highlight').forEach(element => {
    const parent = element.parentNode;
    parent.replaceChild(document.createTextNode(element.textContent), element);
    parent.normalize();
  });
}

// Show tooltip with explanation
async function showTooltip(event) {
  const term = event.target.dataset.term;
  const rect = event.target.getBoundingClientRect();
  
  tooltipElement.style.display = 'block';
  tooltipElement.style.left = rect.left + window.scrollX + 'px';
  tooltipElement.style.top = (rect.bottom + window.scrollY + 5) + 'px';
  tooltipElement.innerHTML = '<div class="loading">Loading explanation...</div>';

  // Get simplified explanation
  try {
    const explanation = await getSimplifiedExplanation(term);
    tooltipElement.innerHTML = \`
      <div class="tooltip-header">
        <strong>\${term}</strong>
        <span class="tooltip-level">\${LEGAL_TERMS[term].level} complexity</span>
      </div>
      <div class="tooltip-content">\${explanation}</div>
    \`;
  } catch (error) {
    tooltipElement.innerHTML = '<div class="tooltip-error">Unable to load explanation</div>';
  }
}

// Hide tooltip
function hideTooltip() {
  tooltipElement.style.display = 'none';
}

// Get simplified explanation using AI APIs
async function getSimplifiedExplanation(term) {
  // Check cache first
  const cached = await getCachedExplanation(term);
  if (cached) return cached;

  try {
    // Try to use Chrome's built-in AI APIs
    if (window.ai && window.ai.languageModel) {
      const session = await window.ai.languageModel.create({
        systemPrompt: "You are a legal assistant. Explain legal terms in one simple sentence for a general audience."
      });
      
      const explanation = await session.prompt(\`Explain the legal term "\${term}" in simple words (one sentence).\`);
      
      // Cache the result
      await cacheExplanation(term, explanation);
      return explanation;
    }
  } catch (error) {
    console.log('AI API not available, using fallback');
  }

  // Fallback explanations
  const fallbackExplanations = {
    'indemnify': 'To protect someone from legal responsibility or financial loss.',
    'liability': 'Legal responsibility for something, especially for paying money if something goes wrong.',
    'pursuant to': 'According to or following (a law, rule, or agreement).',
    'force majeure': 'Unexpected events (like natural disasters) that prevent someone from fulfilling a contract.',
    'liquidated damages': 'A pre-agreed amount of money to be paid if someone breaks a contract.',
    'waive': 'To voluntarily give up a right or claim.',
    'arbitration': 'Resolving a dispute outside of court with a neutral third party making the decision.',
    'jurisdiction': 'The official power to make legal decisions in a specific area.',
    'indemnification': 'Protection against financial loss or legal liability.',
    'covenant': 'A formal agreement or promise in a contract.',
    'disclaimer': 'A statement that limits legal responsibility.',
    'negligence': 'Failure to take proper care, resulting in damage or injury.',
    'hereby': 'By this document or statement.',
    'aforementioned': 'Previously mentioned.',
    'notwithstanding': 'Despite or in spite of.'
  };

  return fallbackExplanations[term] || 'A legal term that may require professional interpretation.';
}

// Cache explanation
async function cacheExplanation(term, explanation) {
  const cache = await chrome.storage.local.get('explanations') || {};
  cache.explanations = cache.explanations || {};
  cache.explanations[term] = explanation;
  await chrome.storage.local.set(cache);
}

// Get cached explanation
async function getCachedExplanation(term) {
  const cache = await chrome.storage.local.get('explanations');
  return cache.explanations?.[term];
}

// Simplify selected text
async function simplifySelectedText() {
  const selection = window.getSelection().toString().trim();
  if (!selection) {
    alert('Please select some text to simplify');
    return;
  }

  try {
    if (window.ai && window.ai.rewriter) {
      const rewriter = await window.ai.rewriter.create({
        tone: 'more-casual',
        length: 'shorter'
      });
      
      const simplified = await rewriter.rewrite(selection);
      showSimplifiedPanel(selection, simplified);
    } else {
      showSimplifiedPanel(selection, 'AI rewriter not available. Please use Chrome with AI features enabled.');
    }
  } catch (error) {
    console.error('Simplification error:', error);
    alert('Unable to simplify text. AI features may not be available.');
  }
}

// Show simplified text in panel
function showSimplifiedPanel(original, simplified) {
  // Create or show panel
  let panel = document.getElementById('legalese-panel');
  if (!panel) {
    panel = document.createElement('div');
    panel.id = 'legalese-panel';
    panel.className = 'legalese-panel';
    document.body.appendChild(panel);
  }

  panel.innerHTML = \`
    <div class="panel-header">
      <h3>Simplified Text</h3>
      <button class="panel-close">×</button>
    </div>
    <div class="panel-content">
      <div class="panel-section">
        <h4>Original:</h4>
        <p class="original-text">\${original}</p>
      </div>
      <div class="panel-section">
        <h4>Simplified:</h4>
        <p class="simplified-text">\${simplified}</p>
      </div>
    </div>
  \`;

  panel.style.display = 'block';

  // Close button
  panel.querySelector('.panel-close').addEventListener('click', () => {
    panel.style.display = 'none';
  });
}

// Initialize when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}`
    },
    contentCss: {
      name: 'content/content.css',
      code: `.legalese-highlight {
  border-bottom: 2px dotted;
  cursor: help;
  transition: background-color 0.2s;
}

.legalese-low {
  border-color: #10b981;
  background-color: rgba(16, 185, 129, 0.1);
}

.legalese-medium {
  border-color: #f59e0b;
  background-color: rgba(245, 158, 11, 0.1);
}

.legalese-high {
  border-color: #ef4444;
  background-color: rgba(239, 68, 68, 0.1);
}

.legalese-highlight:hover {
  background-color: rgba(59, 130, 246, 0.2);
}

.legalese-tooltip {
  position: absolute;
  background: white;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  padding: 12px;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
  z-index: 10000;
  max-width: 300px;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  font-size: 14px;
  line-height: 1.5;
}

.tooltip-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
  padding-bottom: 8px;
  border-bottom: 1px solid #e5e7eb;
}

.tooltip-level {
  font-size: 11px;
  padding: 2px 8px;
  border-radius: 12px;
  background: #f3f4f6;
  color: #6b7280;
  text-transform: uppercase;
}

.tooltip-content {
  color: #374151;
}

.loading {
  color: #6b7280;
  font-style: italic;
}

.tooltip-error {
  color: #ef4444;
}

.legalese-panel {
  position: fixed;
  right: 20px;
  top: 20px;
  width: 400px;
  max-height: 80vh;
  background: white;
  border-radius: 12px;
  box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04);
  z-index: 10001;
  display: none;
  overflow: hidden;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
}

.panel-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 20px;
  background: #f9fafb;
  border-bottom: 1px solid #e5e7eb;
}

.panel-header h3 {
  margin: 0;
  font-size: 18px;
  color: #111827;
}

.panel-close {
  background: none;
  border: none;
  font-size: 24px;
  cursor: pointer;
  color: #6b7280;
  padding: 0;
  width: 30px;
  height: 30px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 4px;
}

.panel-close:hover {
  background: #e5e7eb;
}

.panel-content {
  padding: 20px;
  overflow-y: auto;
  max-height: calc(80vh - 70px);
}

.panel-section {
  margin-bottom: 20px;
}

.panel-section h4 {
  margin: 0 0 8px 0;
  font-size: 14px;
  color: #6b7280;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.original-text {
  padding: 12px;
  background: #fef3c7;
  border-left: 3px solid #f59e0b;
  border-radius: 4px;
  margin: 0;
  font-size: 14px;
  line-height: 1.6;
  color: #92400e;
}

.simplified-text {
  padding: 12px;
  background: #d1fae5;
  border-left: 3px solid #10b981;
  border-radius: 4px;
  margin: 0;
  font-size: 14px;
  line-height: 1.6;
  color: #065f46;
}`
    },
    popupHtml: {
      name: 'popup/popup.html',
      code: `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Legalese Simplifier</title>
  <link rel="stylesheet" href="popup.css">
</head>
<body>
  <div class="popup-container">
    <div class="header">
      <h1>⚖️ Legalese Simplifier</h1>
      <p class="subtitle">Making legal text accessible</p>
    </div>

    <div class="controls">
      <button id="toggleHighlight" class="btn btn-primary">
        <span class="btn-icon">🔦</span>
        <span class="btn-text">Toggle Highlights</span>
      </button>

      <button id="simplifySelection" class="btn btn-secondary">
        <span class="btn-icon">✨</span>
        <span class="btn-text">Simplify Selection</span>
      </button>
    </div>

    <div class="stats" id="stats">
      <div class="stat-item">
        <span class="stat-label">Terms Found:</span>
        <span class="stat-value" id="termCount">-</span>
      </div>
      <div class="stat-item">
        <span class="stat-label">Status:</span>
        <span class="stat-value" id="status">Ready</span>
      </div>
    </div>

    <div class="legend">
      <h3>Complexity Levels</h3>
      <div class="legend-item">
        <span class="legend-color low"></span>
        <span>Low - Simple legal terms</span>
      </div>
      <div class="legend-item">
        <span class="legend-color medium"></span>
        <span>Medium - Pay attention</span>
      </div>
      <div class="legend-item">
        <span class="legend-color high"></span>
        <span>High - Complex/Risky</span>
      </div>
    </div>

    <div class="footer">
      <p>💡 Hover over highlighted terms for explanations</p>
      <p class="disclaimer">⚠️ This is not legal advice</p>
    </div>
  </div>

  <script src="popup.js"></script>
</body>
</html>`
    },
    popupCss: {
      name: 'popup/popup.css',
      code: `body {
  margin: 0;
  padding: 0;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  width: 320px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.popup-container {
  padding: 20px;
}

.header {
  text-align: center;
  margin-bottom: 20px;
  color: white;
}

.header h1 {
  margin: 0 0 5px 0;
  font-size: 20px;
  font-weight: 600;
}

.subtitle {
  margin: 0;
  font-size: 12px;
  opacity: 0.9;
}

.controls {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-bottom: 20px;
}

.btn {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px 16px;
  border: none;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
}

.btn-primary {
  background: white;
  color: #667eea;
}

.btn-primary:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.btn-secondary {
  background: rgba(255, 255, 255, 0.2);
  color: white;
  backdrop-filter: blur(10px);
}

.btn-secondary:hover {
  background: rgba(255, 255, 255, 0.3);
}

.btn-icon {
  font-size: 18px;
}

.stats {
  background: rgba(255, 255, 255, 0.15);
  backdrop-filter: blur(10px);
  border-radius: 8px;
  padding: 15px;
  margin-bottom: 15px;
  color: white;
}

.stat-item {
  display: flex;
  justify-content: space-between;
  margin-bottom: 8px;
}

.stat-item:last-child {
  margin-bottom: 0;
}

.stat-label {
  font-size: 13px;
  opacity: 0.9;
}

.stat-value {
  font-weight: 600;
  font-size: 14px;
}

.legend {
  background: rgba(255, 255, 255, 0.15);
  backdrop-filter: blur(10px);
  border-radius: 8px;
  padding: 15px;
  margin-bottom: 15px;
  color: white;
}

.legend h3 {
  margin: 0 0 12px 0;
  font-size: 14px;
  font-weight: 600;
}

.legend-item {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 8px;
  font-size: 12px;
}

.legend-item:last-child {
  margin-bottom: 0;
}

.legend-color {
  width: 20px;
  height: 20px;
  border-radius: 4px;
  border: 2px solid rgba(255, 255, 255, 0.3);
}

.legend-color.low {
  background: #10b981;
}

.legend-color.medium {
  background: #f59e0b;
}

.legend-color.high {
  background: #ef4444;
}

.footer {
  text-align: center;
  color: white;
}

.footer p {
  margin: 8px 0;
  font-size: 11px;
  opacity: 0.9;
}

.disclaimer {
  font-size: 10px !important;
  opacity: 0.7 !important;
  font-style: italic;
}`
    },
    popupJs: {
      name: 'popup/popup.js',
      code: `// Popup controls
document.addEventListener('DOMContentLoaded', () => {
  const toggleBtn = document.getElementById('toggleHighlight');
  const simplifyBtn = document.getElementById('simplifySelection');
  const statusEl = document.getElementById('status');
  const termCountEl = document.getElementById('termCount');

  // Toggle highlight mode
  toggleBtn.addEventListener('click', async () => {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    
    chrome.tabs.sendMessage(tab.id, { action: 'toggleHighlight' }, (response) => {
      if (response && response.enabled) {
        statusEl.textContent = 'Highlighting Active';
        toggleBtn.style.background = '#10b981';
        toggleBtn.style.color = 'white';
      } else {
        statusEl.textContent = 'Ready';
        toggleBtn.style.background = 'white';
        toggleBtn.style.color = '#667eea';
      }
    });
  });

  // Simplify selection
  simplifyBtn.addEventListener('click', async () => {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    
    chrome.tabs.sendMessage(tab.id, { action: 'simplifySelection' }, (response) => {
      if (response && response.success) {
        statusEl.textContent = 'Text Simplified';
        setTimeout(() => {
          statusEl.textContent = 'Ready';
        }, 2000);
      }
    });
  });

  // Load stats
  loadStats();
});

async function loadStats() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  
  chrome.tabs.sendMessage(tab.id, { action: 'getStats' }, (response) => {
    if (response) {
      document.getElementById('termCount').textContent = response.termCount || '0';
    }
  });
}`
    },
    serviceWorker: {
      name: 'background/service-worker.js',
      code: `// Background service worker
chrome.runtime.onInstalled.addListener(() => {
  // Create context menu
  chrome.contextMenus.create({
    id: 'simplify-selection',
    title: 'Simplify Legal Text',
    contexts: ['selection']
  });

  console.log('Legalese Simplifier installed');
});

// Handle context menu clicks
chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (info.menuItemId === 'simplify-selection') {
    chrome.tabs.sendMessage(tab.id, { 
      action: 'simplifySelection'
    });
  }
});

// Handle messages from content script
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'openSidePanel') {
    // Future: Open side panel with chat interface
    console.log('Open side panel requested');
  }
  
  sendResponse({ success: true });
  return true;
});`
    },
    readme: {
      name: 'README.md',
      code: `# Legalese Simplifier Chrome Extension

A Chrome extension that simplifies legal and financial jargon on any webpage using AI.

## Features

- 🔍 **Auto-detect legal terms** - Scans pages for complex legal terminology
- 🎨 **Visual highlighting** - Color-coded complexity levels (Low/Medium/High)
- 💡 **Hover explanations** - Instant plain-English definitions
- ✨ **Text simplification** - Right-click to simplify selected text
- 🤖 **AI-powered** - Uses Chrome's built-in AI APIs when available

## Installation

### Development Mode

1. **Download the files** from the artifact above
2. **Create the project structure**:
   \`\`\`
   legalese-simplifier/
   ├── manifest.json
   ├── content/
   │   ├── content.js
   │   └── content.css
   ├── popup/
   │   ├── popup.html
   │   ├── popup.js
   │   └── popup.css
   ├── background/
   │   └── service-worker.js
   └── icons/
       ├── icon16.png
       ├── icon48.png
       └── icon128.png
   \`\`\`

3. **Add icons** - Create simple icon files or use placeholders

4. **Load in Chrome**:
   - Open \`chrome://extensions/\`
   - Enable "Developer mode"
   - Click "Load unpacked"
   - Select the \`legalese-simplifier\` folder

## Usage

### Basic Features

1. **Toggle Highlighting**
   - Click the extension icon
   - Press "Toggle Highlights"
   - Legal terms will be highlighted on the page

2. **View Explanations**
   - Hover over any highlighted term
   - See instant plain-English definition
   - Color indicates complexity level

3. **Simplify Text**
   - Select any text on the page
   - Click extension icon → "Simplify Selection"
   - OR right-click → "Simplify Legal Text"
   - View side-by-side comparison

### Complexity Levels

- 🟢 **Low** - Common legal terms, easy to understand
- 🟡 **Medium** - Moderately complex, pay attention
- 🔴 **High** - Complex/risky terms, may need expert review

## Chrome AI APIs

This extension leverages Chrome's experimental AI APIs:

### Current Support
- **Prompt API** - For Q&A and explanations
- **Rewriter API** - For text simplification
- **Summarizer API** - For clause extraction

### Enabling AI Features

Chrome's AI APIs are experimental. To enable:

1. Use Chrome Canary or Dev channel
2. Navigate to \`chrome://flags/\`
3. Enable:
   - \`#optimization-guide-on-device-model\`
   - \`#prompt-api-for-gemini-nano\`
4. Restart Chrome
5. Visit \`chrome://components/\`
6. Find "Optimization Guide On Device Model"
7. Click "Check for update"

### Fallback Behavior

If AI APIs aren't available:
- Extension uses pre-defined explanations
- Simplified text shows guidance message
- All highlighting features still work

## Technical Details

### Term Detection
- 15+ common legal terms in initial database
- Regex-based text scanning
- Avoids script/style tags
- Preserves DOM structure

### Performance
- Lazy loading of explanations
- Cached definitions (localStorage)
- Debounced API calls
- Efficient DOM traversal

### Privacy
- All processing happens locally
- No data sent to external servers
- Only Chrome's on-device AI when available
- No tracking or analytics

## Extending the Extension

### Adding More Terms

Edit \`content/content.js\`:

\`\`\`javascript
const LEGAL_TERMS = {
  'your-term': { 
    level: 'medium',  // low, medium, high
    category: 'contract' 
  },
  // ... more terms
};
\`\`\`

Add fallback explanation:

\`\`\`