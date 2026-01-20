import { Ruler, Play, Pause, Gauge, AlignJustify, AlignCenter } from 'lucide-react';
import type { DisplayMode } from '../../types';

interface ReaderControlsProps {
  isPlaying: boolean;
  onPlayPause: () => void;
  onOpenChunkSettings: () => void;
  onOpenWpmSettings: () => void;
  activePanel: 'wpm' | 'chunk' | null;
  displayMode: DisplayMode;
  onToggleDisplayMode: () => void;
}

export function ReaderControls({
  isPlaying,
  onPlayPause,
  onOpenChunkSettings,
  onOpenWpmSettings,
  activePanel,
  displayMode,
  onToggleDisplayMode,
}: ReaderControlsProps) {
  return (
    <div className="reader-controls">
      <button
        className={`reader-control-btn ${activePanel === 'chunk' ? 'reader-control-btn--active' : ''}`}
        onClick={onOpenChunkSettings}
        title="Words per chunk"
      >
        <Ruler size={24} />
      </button>

      <button
        className="reader-control-btn reader-control-btn--play"
        onClick={onPlayPause}
        title={isPlaying ? 'Pause' : 'Play'}
      >
        {isPlaying ? <Pause size={28} /> : <Play size={28} />}
      </button>

      <button
        className={`reader-control-btn ${activePanel === 'wpm' ? 'reader-control-btn--active' : ''}`}
        onClick={onOpenWpmSettings}
        title="Words per minute"
      >
        <Gauge size={24} />
      </button>

      <button
        className="reader-control-btn"
        onClick={onToggleDisplayMode}
        title={displayMode === 'context' ? 'Switch to focus mode' : 'Switch to context mode'}
      >
        {displayMode === 'context' ? <AlignJustify size={24} /> : <AlignCenter size={24} />}
      </button>
    </div>
  );
}
