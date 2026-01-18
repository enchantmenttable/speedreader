import { useState } from 'react';
import { X } from 'lucide-react';
import { useReadingPlayer } from '../../hooks/useReadingPlayer';
import { useKeyboardControls } from '../../hooks/useKeyboardControls';
import { ReaderContent } from './ReaderContent';
import { ReaderControls } from './ReaderControls';
import { InlineSettings } from './InlineSettings';
import { DoneMessage } from './DoneMessage';

interface ReadingPlayerProps {
  content: string;
  mode: 'overlay' | 'fullpage';
  onClose?: () => void;
  initialWpm?: number;
  initialWordsPerChunk?: number;
}

export function ReadingPlayer({
  content,
  mode,
  onClose,
  initialWpm = 250,
  initialWordsPerChunk = 3,
}: ReadingPlayerProps) {
  const [activePanel, setActivePanel] = useState<'wpm' | 'chunk' | null>(null);

  const {
    chunks,
    currentIndex,
    isPlaying,
    isDone,
    wpm,
    wordsPerChunk,
    togglePlayPause,
    jumpToChunk,
    setWpm,
    setWordsPerChunk,
    restart,
  } = useReadingPlayer({
    content,
    initialWpm,
    initialWordsPerChunk,
  });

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
        />
      </div>
    </div>
  );
}
