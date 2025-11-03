// Background service worker for Research Assistant Pro

import { saveSource, updateSource, saveHighlight, saveConflict, getAllSources, getSettings } from '../utils/storage.js';
import { analyzeMultipleSources, initializeAI, summarizeSource, extractKeyFindings } from '../utils/ai-analyzer.js';

// Initialize AI when extension loads
initializeAI();

// Listen for installation
chrome.runtime.onInstalled.addListener(async (details) => {
  if (details.reason === 'install') {
    // Set default settings with smart exclusions
    await chrome.storage.local.set({
      research_settings: {
        autoTrack: false, // OFF by default - user must enable
        citationStyle: 'APA',
        conflictDetection: true,
        researchMode: false, // New toggle for research sessions
        excludedDomains: [
          'localhost', '127.0.0.1',
          'youtube.com', 'gmail.com', 'mail.google.com',
          'facebook.com', 'twitter.com', 'instagram.com',
          'reddit.com', 'linkedin.com',
          'github.com', 'stackoverflow.com',
          'netflix.com', 'amazon.com', 'ebay.com',
          'blackboard.com', 'canvas.instructure.com',
          'zoom.us', 'teams.microsoft.com',
        ],
      },
    });

    // Open welcome page
    chrome.tabs.create({
      url: chrome.runtime.getURL('dashboard.html') + '?welcome=true',
    });
  }
});

// Listen for messages from content scripts and popup
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === 'trackSource') {
    handleTrackSource(message.metadata, sender.tab);
    sendResponse({ success: true });
  } else if (message.action === 'saveHighlight') {
    handleSaveHighlight(message.highlight, sender.tab);
    sendResponse({ success: true });
  } else if (message.action === 'openDashboard') {
    chrome.tabs.create({ url: chrome.runtime.getURL('dashboard.html') });
    sendResponse({ success: true });
  } else if (message.action === 'getCurrentTab') {
    handleGetCurrentTab(sendResponse);
    return true; // Keep channel open for async response
  }
});

// Handle source tracking
async function handleTrackSource(metadata, tab) {
  try {
    const settings = await getSettings();

    // Save the source
    const savedSource = await saveSource(metadata);

    // Generate AI summary and key findings in background
    generateAIAnalysis(savedSource);

    // Check for conflicts if enabled
    if (settings.conflictDetection) {
      const allSources = await getAllSources();
      const conflicts = await analyzeMultipleSources(
        allSources.filter(s => s.id !== savedSource.id),
        savedSource
      );

      // Save any detected conflicts
      for (const conflict of conflicts) {
        await saveConflict(conflict);
      }

      // Notify if conflicts found
      if (conflicts.length > 0) {
        chrome.tabs.sendMessage(tab.id, {
          action: 'showNotification',
          message: `⚠️ ${conflicts.length} potential conflict${conflicts.length > 1 ? 's' : ''} detected!`,
        });

        // Show badge
        chrome.action.setBadgeText({ text: String(conflicts.length), tabId: tab.id });
        chrome.action.setBadgeBackgroundColor({ color: '#ef4444', tabId: tab.id });
      }
    }

    console.log('Source tracked:', savedSource.title);
  } catch (error) {
    console.error('Failed to track source:', error);
  }
}

// Generate AI summary and key findings (runs in background)
async function generateAIAnalysis(source) {
  try {
    // Generate summary
    const summary = await summarizeSource(source);

    // Extract key findings
    const keyFindings = await extractKeyFindings(source);

    // Update source with AI-generated data
    await updateSource(source.id, {
      summary,
      keyFindings,
    });

    console.log('AI analysis completed for:', source.title);
  } catch (error) {
    console.error('Failed to generate AI analysis:', error);
  }
}

// Handle highlight saving
async function handleSaveHighlight(highlight, tab) {
  try {
    // Find the source by URL
    const allSources = await getAllSources();
    const source = allSources.find(s => s.url === highlight.url);

    if (source) {
      await saveHighlight(source.id, highlight);

      // Send confirmation
      chrome.tabs.sendMessage(tab.id, {
        action: 'showNotification',
        message: '✓ Highlight saved!',
      });

      console.log('Highlight saved for:', source.title);
    }
  } catch (error) {
    console.error('Failed to save highlight:', error);
  }
}

// Get current tab info
async function handleGetCurrentTab(sendResponse) {
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

    if (tab) {
      // Get metadata from content script
      chrome.tabs.sendMessage(tab.id, { action: 'getPageMetadata' }, (response) => {
        if (chrome.runtime.lastError) {
          sendResponse({ error: 'Could not get page metadata' });
        } else {
          sendResponse({ tab, metadata: response });
        }
      });
    } else {
      sendResponse({ error: 'No active tab' });
    }
  } catch (error) {
    sendResponse({ error: error.message });
  }
}

// Listen for tab updates to track navigation
chrome.tabs.onUpdated.addListener(async (tabId, changeInfo, tab) => {
  // Clear badge when navigating to new page
  if (changeInfo.status === 'loading') {
    chrome.action.setBadgeText({ text: '', tabId: tabId });
  }
});

// Context menu for quick actions
chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: 'saveToResearch',
    title: 'Save to Research Library',
    contexts: ['page', 'selection', 'link'],
  });

  chrome.contextMenus.create({
    id: 'openDashboard',
    title: 'Open Research Dashboard',
    contexts: ['page'],
  });
});

chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (info.menuItemId === 'saveToResearch') {
    // Force save current page
    chrome.tabs.sendMessage(tab.id, { action: 'getPageMetadata' }, async (metadata) => {
      if (metadata) {
        await handleTrackSource(metadata, tab);
        chrome.tabs.sendMessage(tab.id, {
          action: 'showNotification',
          message: '✓ Saved to Research Library',
        });
      }
    });
  } else if (info.menuItemId === 'openDashboard') {
    chrome.tabs.create({ url: chrome.runtime.getURL('dashboard.html') });
  }
});

console.log('Research Assistant Pro: Background service worker initialized');
