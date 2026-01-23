import { Ruler, Play, Pause, Gauge, Pencil, BookOpen, ScanText, SquareMinus } from 'lucide-react';
import type { DisplayMode } from '../../types';

interface ReaderControlsProps {
    isPlaying: boolean;
    onPlayPause: () => void;
    onOpenChunkSettings: () => void;
    onOpenWpmSettings: () => void;
    activePanel: 'wpm' | 'chunk' | null;
    displayMode: DisplayMode;
    onToggleDisplayMode: () => void;
    isEditing?: boolean;
    onToggleEdit?: () => void;
}

export function ReaderControls({
    isPlaying,
    onPlayPause,
    onOpenChunkSettings,
    onOpenWpmSettings,
    activePanel,
    displayMode,
    onToggleDisplayMode,
    isEditing,
    onToggleEdit,
}: ReaderControlsProps) {
    return (
        <div className="reader-controls">
            {/* Ruler - words per chunk */}
            <button
                className={`reader-control-btn ${activePanel === 'chunk' ? 'reader-control-btn--active' : ''}`}
                onClick={onOpenChunkSettings}
                title="Words per chunk"
            >
                <Ruler size={24} />
            </button>

            {/* Speed - WPM */}
            <button
                className={`reader-control-btn ${activePanel === 'wpm' ? 'reader-control-btn--active' : ''}`}
                onClick={onOpenWpmSettings}
                title="Words per minute"
            >
                <Gauge size={24} />
            </button>

            {/* Play/Pause */}
            <button
                className="reader-control-btn reader-control-btn--play"
                onClick={onPlayPause}
                title={isPlaying ? 'Pause' : 'Play'}
            >
                {isPlaying ? <Pause size={28} /> : <Play size={28} />}
            </button>

            {/* Edit */}
            {onToggleEdit && (
                <button
                    className={`reader-control-btn ${isEditing ? 'reader-control-btn--active' : ''}`}
                    onClick={onToggleEdit}
                    disabled={isPlaying}
                    title={isPlaying ? 'Pause to edit' : isEditing ? 'Done editing' : 'Edit content'}
                >
                    {isEditing ? <Pencil size={24} /> : <BookOpen size={24} />}
                </button>
            )}

            {/* Reading mode */}
            <button
                className="reader-control-btn"
                onClick={onToggleDisplayMode}
                title={displayMode === 'context' ? 'Switch to focus mode' : 'Switch to context mode'}
            >
                {displayMode === 'context' ? <ScanText size={24} /> : <SquareMinus size={24} />}
            </button>
        </div>
    );
}
