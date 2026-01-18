import { createRoot, Root } from 'react-dom/client';
import { extractContent } from '../lib/readability';
import { getSettings } from '../lib/storage';
import { ContentApp } from './ContentApp';
// Import CSS as inline string for shadow DOM injection
import readerStyles from '../styles/reader.css?inline';

let reactRoot: Root | null = null;
let container: HTMLDivElement | null = null;

function createOverlayContainer(): { shadow: ShadowRoot; root: HTMLDivElement } {
  // Create container element
  container = document.createElement('div');
  container.id = 'speedreader-overlay-container';

  // Create shadow DOM for style isolation
  const shadow = container.attachShadow({ mode: 'closed' });

  // Inject styles into shadow DOM
  const styleEl = document.createElement('style');
  styleEl.textContent = readerStyles;
  shadow.appendChild(styleEl);

  // Create React root element
  const root = document.createElement('div');
  root.id = 'speedreader-react-root';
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
    console.warn('SpeedReader: Could not extract content from this page');
    return;
  }

  // Get settings
  const settings = await getSettings();

  // Create overlay container with shadow DOM
  const { root } = createOverlayContainer();

  // Render React app
  reactRoot = createRoot(root);
  reactRoot.render(
    <ContentApp
      content={extracted.textContent}
      initialWpm={settings.defaultWpm}
      initialWordsPerChunk={settings.defaultWordsPerChunk}
      onClose={destroyOverlay}
    />
  );
}

// Listen for messages from popup
chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message.type === 'START_OVERLAY') {
    showOverlay();
    sendResponse({ success: true });
  } else if (message.type === 'EXTRACT_CONTENT') {
    const content = extractContent(document);
    sendResponse({ content });
  }
  return true;
});
