// Background service worker for Warp Reader extension

// Helper to ensure content script is injected before sending messages
async function ensureContentScript(tabId: number): Promise<boolean> {
  try {
    // Try to ping existing content script
    await chrome.tabs.sendMessage(tabId, { type: 'PING' });
    return true;
  } catch {
    // Not injected yet, inject now
    try {
      await chrome.scripting.executeScript({
        target: { tabId },
        files: ['content.js'],
      });
      return true;
    } catch (e) {
      console.error('[WarpReader] Failed to inject content script:', e);
      return false;
    }
  }
}

// Create context menus on install
chrome.runtime.onInstalled.addListener(() => {
  // Parent menu
  chrome.contextMenus.create({
    id: 'warpreader-parent',
    title: 'Warp Reader',
    contexts: ['all'],
  });

  // Read selected text - show in both selection and non-selection contexts
  // We create two separate menu items to handle the enabled/disabled state
  chrome.contextMenus.create({
    id: 'warpreader-selection-enabled',
    parentId: 'warpreader-parent',
    title: 'Read selected text',
    contexts: ['selection'], // Only shows when text is selected
  });

  chrome.contextMenus.create({
    id: 'warpreader-selection-disabled',
    parentId: 'warpreader-parent',
    title: 'Read selected text',
    contexts: ['page', 'frame', 'link', 'image', 'video', 'audio'], // Shows when no selection
    enabled: false,
  });

  // Read whole page content
  chrome.contextMenus.create({
    id: 'warpreader-page',
    parentId: 'warpreader-parent',
    title: 'Read entire page',
    contexts: ['all'],
  });
});

// Handle context menu clicks
chrome.contextMenus.onClicked.addListener(async (info, tab) => {
  if (!tab?.id) return;

  // Inject content script if needed
  const injected = await ensureContentScript(tab.id);
  if (!injected) return;

  if (info.menuItemId === 'warpreader-selection-enabled' && info.selectionText) {
    // Send selected text to content script
    chrome.tabs.sendMessage(tab.id, {
      type: 'START_WITH_TEXT',
      text: info.selectionText,
    });
  } else if (info.menuItemId === 'warpreader-page') {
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
