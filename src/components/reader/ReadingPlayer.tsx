import { useState, useCallback } from 'react';
import { X } from 'lucide-react';
import { useReadingPlayer } from '../../hooks/useReadingPlayer';
import { useKeyboardControls } from '../../hooks/useKeyboardControls';
import { ReaderContent } from './ReaderContent';
import { ReaderControls } from './ReaderControls';
import { InlineSettings } from './InlineSettings';
import { DoneMessage } from './DoneMessage';
import type { DisplayMode } from '../../types';

interface ReadingPlayerProps {
  content: string;
  mode: 'overlay' | 'fullpage';
  onClose?: () => void;
  initialWpm?: number;
  initialWordsPerChunk?: number;
  initialDisplayMode?: DisplayMode;
  onSettingsChange?: (settings: { wpm?: number; wordsPerChunk?: number; displayMode?: DisplayMode }) => void;
}

export function ReadingPlayer({
  content,
  mode,
  onClose,
  initialWpm = 250,
  initialWordsPerChunk = 3,
  initialDisplayMode = 'context',
  onSettingsChange,
}: ReadingPlayerProps) {
  const [activePanel, setActivePanel] = useState<'wpm' | 'chunk' | null>(null);
  const [displayMode, setDisplayModeState] = useState<DisplayMode>(initialDisplayMode);

  const {
    chunks,
    currentIndex,
    isPlaying,
    isDone,
    wpm,
    wordsPerChunk,
    togglePlayPause,
    jumpToChunk,
    setWpm: setWpmInternal,
    setWordsPerChunk: setWordsPerChunkInternal,
    restart,
  } = useReadingPlayer({
    content,
    initialWpm,
    initialWordsPerChunk,
  });

  // Wrap setters to also persist to storage
  const setWpm = useCallback((newWpm: number) => {
    setWpmInternal(newWpm);
    onSettingsChange?.({ wpm: newWpm });
  }, [setWpmInternal, onSettingsChange]);

  const setWordsPerChunk = useCallback((newCount: number) => {
    setWordsPerChunkInternal(newCount);
    onSettingsChange?.({ wordsPerChunk: newCount });
  }, [setWordsPerChunkInternal, onSettingsChange]);

  const toggleDisplayMode = useCallback(() => {
    const newMode = displayMode === 'context' ? 'focus' : 'context';
    setDisplayModeState(newMode);
    onSettingsChange?.({ displayMode: newMode });
  }, [displayMode, onSettingsChange]);

  useKeyboardControls({
    onTogglePlayPause: togglePlayPause,
    enabled: true,
  });

  const handleOpenChunkSettings = () => {
    setActivePanel(activePanel === 'chunk' ? null : 'chunk');
  };

  const handleOpenWpmSettings = () => {
    setActivePanel(activePanel === 'wpm' ? null : 'wpm');
  };

  const handleCloseSettings = () => {
    setActivePanel(null);
  };

  const isOverlay = mode === 'overlay';

  return (
    <div className={`reading-player ${isOverlay ? 'reading-player--overlay' : 'reading-player--fullpage'}`}>
      {isOverlay && (
        <button className="reading-player-close" onClick={onClose} title="Close">
          <X size={20} />
        </button>
      )}

      <div className="reading-player-content-wrapper">
        {isDone ? (
          <DoneMessage onRestart={restart} />
        ) : (
          <ReaderContent
            chunks={chunks}
            currentIndex={currentIndex}
            isPaused={!isPlaying}
            onChunkClick={jumpToChunk}
            displayMode={displayMode}
          />
        )}
      </div>

      <div className="reading-player-controls-wrapper">
        {activePanel === 'chunk' && (
          <InlineSettings
            type="chunk"
            value={wordsPerChunk}
            onChange={setWordsPerChunk}
            onClose={handleCloseSettings}
          />
        )}

        {activePanel === 'wpm' && (
          <InlineSettings
            type="wpm"
            value={wpm}
            onChange={setWpm}
            onClose={handleCloseSettings}
          />
        )}

        <ReaderControls
          isPlaying={isPlaying}
          onPlayPause={togglePlayPause}
          onOpenChunkSettings={handleOpenChunkSettings}
          onOpenWpmSettings={handleOpenWpmSettings}
          activePanel={activePanel}
          displayMode={displayMode}
          onToggleDisplayMode={toggleDisplayMode}
        />
      </div>
    </div>
  );
}
