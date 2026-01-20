export type DisplayMode = 'context' | 'focus';

export interface Settings {
  defaultMode: 'overlay' | 'fullpage';
  defaultWpm: number;
  defaultWordsPerChunk: number;
  defaultDisplayMode: DisplayMode;
}

export interface ExtractedContent {
  title: string;
  content: string;
  textContent: string;
  length: number;
}

export type MessageType =
  | { type: 'START_OVERLAY' }
  | { type: 'EXTRACT_CONTENT' }
  | { type: 'OPEN_OPTIONS' }
  | { type: 'CONTENT_EXTRACTED'; content: ExtractedContent };
