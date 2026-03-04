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

export type ReadType = 'article' | 'selection';
export type SourceType = 'reader' | 'options';

export type AnalyticsEvent =
  | {
      name: 'session_start';
      params: {
        session_id: string;
        source: SourceType;
        reading_mode: DisplayMode;
        read_type: ReadType;
        speed_wpm: number;
      };
    }
  | {
      name: 'speed_change';
      params: {
        session_id: string;
        new_wpm: number;
      };
    }
  | {
      name: 'reading_complete_90';
      params: {
        session_id: string;
        reading_mode: DisplayMode;
        speed_wpm: number;
      };
    };

export type MessageType =
  | { type: 'START_OVERLAY' }
  | { type: 'EXTRACT_CONTENT' }
  | { type: 'OPEN_OPTIONS' }
  | { type: 'CONTENT_EXTRACTED'; content: ExtractedContent }
  | { type: 'ANALYTICS_EVENT'; event: AnalyticsEvent };
