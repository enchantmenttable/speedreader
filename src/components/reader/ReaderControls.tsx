import { Ruler, Play, Pause, Gauge } from 'lucide-react';

interface ReaderControlsProps {
  isPlaying: boolean;
  onPlayPause: () => void;
  onOpenChunkSettings: () => void;
  onOpenWpmSettings: () => void;
  activePanel: 'wpm' | 'chunk' | null;
}

export function ReaderControls({
  isPlaying,
  onPlayPause,
  onOpenChunkSettings,
  onOpenWpmSettings,
  activePanel,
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
    </div>
  );
}
