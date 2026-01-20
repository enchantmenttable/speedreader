// Background service worker for SpeedReader extension

// Create context menus on install
chrome.runtime.onInstalled.addListener(() => {
  // Parent menu
  chrome.contextMenus.create({
    id: 'speedreader-parent',
    title: 'SpeedReader',
    contexts: ['all'],
  });

  // Read selected text - show in both selection and non-selection contexts
  // We create two separate menu items to handle the enabled/disabled state
  chrome.contextMenus.create({
    id: 'speedreader-selection-enabled',
    parentId: 'speedreader-parent',
    title: 'Speed read selected text',
    contexts: ['selection'], // Only shows when text is selected
  });

  chrome.contextMenus.create({
    id: 'speedreader-selection-disabled',
    parentId: 'speedreader-parent',
    title: 'Speed read selected text',
    contexts: ['page', 'frame', 'link', 'image', 'video', 'audio'], // Shows when no selection
    enabled: false,
  });

  // Read whole page content
  chrome.contextMenus.create({
    id: 'speedreader-page',
    parentId: 'speedreader-parent',
    title: 'Speed read page content',
    contexts: ['all'],
  });
});

// Handle context menu clicks
chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (!tab?.id) return;

  if (info.menuItemId === 'speedreader-selection-enabled' && info.selectionText) {
    // Send selected text to content script
    chrome.tabs.sendMessage(tab.id, {
      type: 'START_WITH_TEXT',
      text: info.selectionText,
    });
  } else if (info.menuItemId === 'speedreader-page') {
    // Tell content script to extract and start
    chrome.tabs.sendMessage(tab.id, {
      type: 'START_OVERLAY',
    });
  }
});

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message.type === 'OPEN_OPTIONS') {
    chrome.runtime.openOptionsPage();
    sendResponse({ success: true });
  }
  return true;
});
