import { useCallback } from 'react';
import { ReadingPlayer } from '../components/reader/ReadingPlayer';
import { saveSettings } from '../lib/storage';
import type { DisplayMode, ReadType } from '../types';

interface ContentAppProps {
  content: string;
  title?: string;
  initialWpm: number;
  initialWordsPerChunk: number;
  initialDisplayMode: DisplayMode;
  onClose: () => void;
  readType: ReadType;
}

export function ContentApp({
  content,
  title,
  initialWpm,
  initialWordsPerChunk,
  initialDisplayMode,
  onClose,
  readType,
}: ContentAppProps) {
  const handleSettingsChange = useCallback((settings: { wpm?: number; wordsPerChunk?: number; displayMode?: DisplayMode }) => {
    if (settings.wpm !== undefined) {
      saveSettings({ defaultWpm: settings.wpm });
    }
    if (settings.wordsPerChunk !== undefined) {
      saveSettings({ defaultWordsPerChunk: settings.wordsPerChunk });
    }
    if (settings.displayMode !== undefined) {
      saveSettings({ defaultDisplayMode: settings.displayMode });
    }
  }, []);

  return (
    <>
      <div className="overlay-backdrop" onClick={onClose} />
      <ReadingPlayer
        content={content}
        title={title}
        mode="overlay"
        onClose={onClose}
        initialWpm={initialWpm}
        initialWordsPerChunk={initialWordsPerChunk}
        initialDisplayMode={initialDisplayMode}
        onSettingsChange={handleSettingsChange}
        readType={readType}
        analyticsSource="reader"
      />
    </>
  );
}
