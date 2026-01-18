import { Readability } from '@mozilla/readability';
import type { ExtractedContent } from '../types';

/**
 * Extract readable content from a document using Mozilla's Readability.
 * Clones the document to avoid modifying the original page.
 */
export function extractContent(doc: Document): ExtractedContent | null {
  // Clone document to avoid modifying the page
  const documentClone = doc.cloneNode(true) as Document;

  const reader = new Readability(documentClone);
  const article = reader.parse();

  console.log('[SpeedReader] Readability raw output:', article);
  console.log('[SpeedReader] title:', article?.title);
  console.log('[SpeedReader] byline:', article?.byline);
  console.log('[SpeedReader] siteName:', article?.siteName);
  console.log('[SpeedReader] content (HTML, first 500 chars):', article?.content?.slice(0, 500));
  console.log('[SpeedReader] textContent (first 500 chars):', article?.textContent?.slice(0, 500));
  console.log('[SpeedReader] length:', article?.length);
  console.log('[SpeedReader] excerpt:', article?.excerpt);
  console.log('[SpeedReader] lang:', article?.lang);
  console.log('[SpeedReader] publishedTime:', article?.publishedTime);

  if (!article || !article.textContent) {
    console.warn('[SpeedReader] No content extracted');
    return null;
  }

  return {
    title: article.title ?? 'Untitled',
    content: article.content ?? '',
    textContent: article.textContent,
    length: article.length ?? article.textContent.length,
  };
}
