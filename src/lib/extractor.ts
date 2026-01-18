import Defuddle from 'defuddle';
import type { ExtractedContent } from '../types';

/**
 * Extract readable content from a document using Defuddle.
 * Clones the document to avoid modifying the original page.
 */
export function extractContent(doc: Document): ExtractedContent | null {
  // Clone document to avoid modifying the page
  const documentClone = doc.cloneNode(true) as Document;

  const defuddle = new Defuddle(documentClone);
  const result = defuddle.parse();

  console.log('[SpeedReader] Defuddle output:', result);

  if (!result || !result.content) {
    console.warn('[SpeedReader] No content extracted');
    return null;
  }

  // Extract textContent from HTML (Defuddle only returns HTML content)
  const tempDiv = document.createElement('div');
  tempDiv.innerHTML = result.content;
  const textContent = tempDiv.textContent || tempDiv.innerText || '';

  if (!textContent.trim()) {
    console.warn('[SpeedReader] No text content extracted');
    return null;
  }

  return {
    title: result.title ?? 'Untitled',
    content: result.content,
    textContent: textContent,
    length: result.wordCount ?? textContent.split(/\s+/).length,
  };
}
