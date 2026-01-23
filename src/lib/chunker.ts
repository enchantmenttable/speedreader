export interface Chunk {
  words: string[];
  startsNewParagraph: boolean;
}

/**
 * Splits text into chunks of specified word count.
 * Preserves paragraph breaks (double newlines).
 * Returns array of Chunk objects.
 */
export function chunkText(text: string, wordsPerChunk: number): Chunk[] {
  // Split by paragraph breaks first
  const paragraphs = text.split(/\n\n+/);

  const chunks: Chunk[] = [];

  for (const paragraph of paragraphs) {
    const trimmed = paragraph.trim();
    if (!trimmed) continue;

    // Split paragraph into words
    const words = trimmed.split(/\s+/).filter((word) => word.length > 0);

    // Chunk the paragraph
    for (let i = 0; i < words.length; i += wordsPerChunk) {
      chunks.push({
        words: words.slice(i, i + wordsPerChunk),
        startsNewParagraph: i === 0, // First chunk of paragraph
      });
    }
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
