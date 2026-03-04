import { createRoot, Root } from 'react-dom/client';
import { extractContent } from '../lib/extractor';
import { getSettings } from '../lib/storage';
import { ContentApp } from './ContentApp';
import type { ReadType } from '../types';
// Import CSS as inline string for shadow DOM injection
import readerStyles from '../styles/reader.css?inline';

let reactRoot: Root | null = null;
let container: HTMLDivElement | null = null;

function createOverlayContainer(): { shadow: ShadowRoot; root: HTMLDivElement } {
  // Create container element
  container = document.createElement('div');
  container.id = 'warpreader-overlay-container';

  // Create shadow DOM for style isolation
  const shadow = container.attachShadow({ mode: 'closed' });

  // Inject styles into shadow DOM
  const styleEl = document.createElement('style');
  styleEl.textContent = readerStyles;
  shadow.appendChild(styleEl);

  // Create React root element
  const root = document.createElement('div');
  root.id = 'warpreader-react-root';
  shadow.appendChild(root);

  document.body.appendChild(container);

  return { shadow, root };
}

function destroyOverlay() {
  if (reactRoot) {
    reactRoot.unmount();
    reactRoot = null;
  }
  if (container) {
    container.remove();
    container = null;
  }
}

async function showOverlay() {
  // Extract content from current page
  const extracted = extractContent(document);
  if (!extracted) {
    console.warn('WarpReader: Could not extract content from this page');
    return;
  }

  await showOverlayWithContent(extracted.textContent, extracted.title, 'article');
}

async function showOverlayWithContent(text: string, title?: string, readType: ReadType = 'article') {
  // Destroy existing overlay if any
  destroyOverlay();

  // Get settings
  const settings = await getSettings();

  // Create overlay container with shadow DOM
  const { root } = createOverlayContainer();

  // Render React app
  reactRoot = createRoot(root);
  reactRoot.render(
    <ContentApp
      content={text}
      title={title}
      initialWpm={settings.defaultWpm}
      initialWordsPerChunk={settings.defaultWordsPerChunk}
      initialDisplayMode={settings.defaultDisplayMode}
      onClose={destroyOverlay}
      readType={readType}
    />
  );
}

// Listen for messages from popup and background
chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message.type === 'PING') {
    // Used to check if content script is already injected
    sendResponse({ pong: true });
    return;
  }
  if (message.type === 'START_OVERLAY') {
    showOverlay();
    sendResponse({ success: true });
  } else if (message.type === 'START_WITH_TEXT' && message.text) {
    showOverlayWithContent(message.text, 'Selected Text', 'selection');
    sendResponse({ success: true });
  } else if (message.type === 'EXTRACT_CONTENT') {
    const content = extractContent(document);
    sendResponse({ content });
  }
  return true;
});
