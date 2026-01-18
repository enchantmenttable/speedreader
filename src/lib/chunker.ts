/**
 * Splits text into chunks of specified word count.
 * Returns array of word arrays (chunks).
 */
export function chunkText(text: string, wordsPerChunk: number): string[][] {
  // Split on whitespace and filter empty strings
  const words = text.split(/\s+/).filter((word) => word.length > 0);

  const chunks: string[][] = [];
  for (let i = 0; i < words.length; i += wordsPerChunk) {
    chunks.push(words.slice(i, i + wordsPerChunk));
  }

  return chunks;
}

/**
 * Rechunk existing chunks to a new size while preserving word order.
 */
export function rechunk(chunks: string[][], newSize: number): string[][] {
  const allWords = chunks.flat();
  return chunkText(allWords.join(' '), newSize);
}

/**
 * Calculate the interval in milliseconds between chunks based on WPM.
 */
export function calculateInterval(wpm: number, wordsPerChunk: number): number {
  const wordsPerSecond = wpm / 60;
  const secondsPerChunk = wordsPerChunk / wordsPerSecond;
  return secondsPerChunk * 1000;
}
