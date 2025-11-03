// Content script for tracking sources and capturing highlights

import { extractMetadata, extractMainContent, isResearchDomain, calculateReadingTime } from '../utils/metadata-extractor.js';

// Track current page
let currentMetadata = null;
let highlightMode = false;
let selectedText = '';

// Initialize when page loads
async function initializeTracking() {
  try {
    // Get settings
    const settings = await chrome.storage.local.get('research_settings');
    const researchMode = settings.research_settings?.researchMode === true;

    // Only track if research mode is ON
    if (!researchMode) {
      console.log('Research Assistant: Research mode is OFF');
      return;
    }

    const currentUrl = window.location.href;
    const currentDomain = window.location.hostname;

    // Check if domain is excluded
    const excludedDomains = settings.research_settings?.excludedDomains || [];
    if (excludedDomains.some(domain => currentDomain.includes(domain))) {
      console.log('Research Assistant: Domain is excluded');
      return;
    }

    // Only track research/academic domains
    if (!isResearchDomain(currentUrl)) {
      console.log('Research Assistant: Not a research domain, skipping');
      return;
    }

    console.log('Research Assistant: Tracking research page');

    // Extract metadata
    currentMetadata = extractMetadata(document, currentUrl);

    // Wait a bit for dynamic content to load
    setTimeout(() => {
      // Extract main content for AI analysis
      currentMetadata.content = extractMainContent(document);

      // Calculate reading time based on content
      currentMetadata.readingTime = calculateReadingTime(currentMetadata.content);

      // Send to background script to save
      chrome.runtime.sendMessage({
        action: 'trackSource',
        metadata: currentMetadata,
      });
    }, 2000);
  } catch (error) {
    console.error('Research Assistant: Failed to track source', error);
  }
}

// Listen for text selection (for highlights)
document.addEventListener('mouseup', handleTextSelection);
document.addEventListener('touchend', handleTextSelection);

function handleTextSelection() {
  const selection = window.getSelection();
  selectedText = selection.toString().trim();

  if (selectedText.length > 0) {
    showHighlightButton(selection);
  } else {
    hideHighlightButton();
  }
}

// Show highlight button near selection
function showHighlightButton(selection) {
  // Remove existing button
  hideHighlightButton();

  const range = selection.getRangeAt(0);
  const rect = range.getBoundingClientRect();

  const button = document.createElement('div');
  button.id = 'research-highlight-btn';
  button.innerHTML = `
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
      <path d="M12 20h9"></path>
      <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"></path>
    </svg>
    <span>Highlight</span>
  `;

  button.style.cssText = `
    position: fixed;
    top: ${rect.bottom + window.scrollY + 5}px;
    left: ${rect.left + window.scrollX}px;
    z-index: 999999;
  `;

  button.addEventListener('click', saveHighlight);
  document.body.appendChild(button);
}

function hideHighlightButton() {
  const button = document.getElementById('research-highlight-btn');
  if (button) {
    button.remove();
  }
}

// Save highlight
async function saveHighlight() {
  if (!selectedText || !currentMetadata) return;

  // Get context (surrounding text)
  const selection = window.getSelection();
  const range = selection.getRangeAt(0);
  const contextNode = range.commonAncestorContainer.parentElement;
  const context = contextNode?.textContent?.substring(0, 500) || selectedText;

  // Send to background to save
  chrome.runtime.sendMessage({
    action: 'saveHighlight',
    highlight: {
      text: selectedText,
      context: context,
      url: window.location.href,
    },
  });

  // Visual feedback
  highlightSelectedText();
  hideHighlightButton();
}

// Visually highlight the selected text
function highlightSelectedText() {
  const selection = window.getSelection();
  if (selection.rangeCount === 0) return;

  const range = selection.getRangeAt(0);
  const span = document.createElement('span');
  span.className = 'research-highlight';
  span.style.cssText = 'background-color: #fef08a; transition: background-color 0.3s;';

  try {
    range.surroundContents(span);

    // Fade out the yellow after 2 seconds
    setTimeout(() => {
      span.style.backgroundColor = 'transparent';
    }, 2000);

    selection.removeAllRanges();
  } catch (e) {
    // If surroundContents fails (complex selection), just show a notification
    showNotification('Highlight saved!');
  }
}

// Show notification
function showNotification(message) {
  const notification = document.createElement('div');
  notification.id = 'research-notification';
  notification.textContent = message;
  notification.style.cssText = `
    position: fixed;
    bottom: 20px;
    right: 20px;
    background: #10b981;
    color: white;
    padding: 12px 20px;
    border-radius: 8px;
    z-index: 999999;
    font-family: system-ui, -apple-system, sans-serif;
    font-size: 14px;
    box-shadow: 0 4px 6px rgba(0,0,0,0.1);
    animation: slideIn 0.3s ease-out;
  `;

  document.body.appendChild(notification);

  setTimeout(() => {
    notification.style.animation = 'slideOut 0.3s ease-out';
    setTimeout(() => notification.remove(), 300);
  }, 3000);
}

// Listen for messages from popup/background
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === 'getPageMetadata') {
    if (!currentMetadata) {
      currentMetadata = extractMetadata(document, window.location.href);
      currentMetadata.content = extractMainContent(document);
      currentMetadata.readingTime = calculateReadingTime(currentMetadata.content);
    }
    sendResponse(currentMetadata);
  } else if (message.action === 'showNotification') {
    showNotification(message.message);
  }
});

// Add CSS animations
const style = document.createElement('style');
style.textContent = `
  @keyframes slideIn {
    from {
      transform: translateX(100%);
      opacity: 0;
    }
    to {
      transform: translateX(0);
      opacity: 1;
    }
  }

  @keyframes slideOut {
    from {
      transform: translateX(0);
      opacity: 1;
    }
    to {
      transform: translateX(100%);
      opacity: 0;
    }
  }

  #research-highlight-btn {
    background: #3b82f6;
    color: white;
    padding: 6px 12px;
    border-radius: 6px;
    cursor: pointer;
    font-family: system-ui, -apple-system, sans-serif;
    font-size: 13px;
    display: flex;
    align-items: center;
    gap: 6px;
    box-shadow: 0 2px 8px rgba(0,0,0,0.15);
    transition: background 0.2s;
  }

  #research-highlight-btn:hover {
    background: #2563eb;
  }

  #research-highlight-btn svg {
    width: 14px;
    height: 14px;
  }
`;
document.head.appendChild(style);

// Initialize
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initializeTracking);
} else {
  initializeTracking();
}
