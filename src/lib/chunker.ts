export interface Chunk {
  words: string[];
  startsNewParagraph: boolean;
  /** true = double newline (paragraph), false = single newline (line break) */
  isLargeBreak?: boolean;
}

/**
 * Splits text into chunks of specified word count.
 * Preserves line breaks (single newline) and paragraph breaks (double newline).
 * Returns array of Chunk objects.
 */
export function chunkText(text: string, wordsPerChunk: number): Chunk[] {
  // Split by any newlines, but track whether it was a single or double newline
  const parts = text.split(/(\n+)/);

  const chunks: Chunk[] = [];
  let pendingLargeBreak = false;
  let isFirstParagraph = true;

  for (let i = 0; i < parts.length; i++) {
    const part = parts[i];

    // Check if this part is a newline separator
    if (/^\n+$/.test(part)) {
      // Double or more newlines = large break (paragraph)
      // Single newline = small break (line break)
      pendingLargeBreak = part.length >= 2;
      continue;
    }

    const trimmed = part.trim();
    if (!trimmed) continue;

    // Split paragraph into words
    const words = trimmed.split(/\s+/).filter((word) => word.length > 0);

    // Chunk the paragraph
    for (let j = 0; j < words.length; j += wordsPerChunk) {
      const isFirstChunk = j === 0;
      chunks.push({
        words: words.slice(j, j + wordsPerChunk),
        startsNewParagraph: isFirstChunk && !isFirstParagraph,
        isLargeBreak: isFirstChunk && !isFirstParagraph ? pendingLargeBreak : undefined,
      });
    }

    isFirstParagraph = false;
    pendingLargeBreak = false;
  }

  return chunks;
}

/**
 * Rechunk existing chunks to a new size while preserving paragraph breaks.
 */
export function rechunk(chunks: Chunk[], newSize: number): Chunk[] {
  // Rebuild paragraphs from chunks
  const paragraphs: string[][] = [];
  let currentParagraph: string[] = [];

  for (const chunk of chunks) {
    if (chunk.startsNewParagraph && currentParagraph.length > 0) {
      paragraphs.push(currentParagraph);
      currentParagraph = [];
    }
    currentParagraph.push(...chunk.words);
  }
  if (currentParagraph.length > 0) {
    paragraphs.push(currentParagraph);
  }

  // Re-chunk each paragraph
  const newChunks: Chunk[] = [];
  for (const paragraph of paragraphs) {
    for (let i = 0; i < paragraph.length; i += newSize) {
      newChunks.push({
        words: paragraph.slice(i, i + newSize),
        startsNewParagraph: i === 0,
      });
    }
  }

  return newChunks;
}

/**
 * Calculate the interval in milliseconds between chunks based on WPM.
 */
export function calculateInterval(wpm: number, wordsPerChunk: number): number {
  const wordsPerSecond = wpm / 60;
  const secondsPerChunk = wordsPerChunk / wordsPerSecond;
  return secondsPerChunk * 1000;
}
