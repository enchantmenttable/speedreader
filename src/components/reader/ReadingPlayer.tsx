import { useState, useCallback, useRef, useEffect, useLayoutEffect } from 'react';
import { X } from 'lucide-react';
import { useReadingPlayer } from '../../hooks/useReadingPlayer';
import { useKeyboardControls } from '../../hooks/useKeyboardControls';
import { ReaderContent } from './ReaderContent';
import { ReaderControls } from './ReaderControls';
import { InlineSettings } from './InlineSettings';
import { DoneMessage } from './DoneMessage';
import { generateSessionId, sendAnalyticsEvent } from '../../lib/analytics';
import type { DisplayMode, ReadType, SourceType } from '../../types';

interface ReadingPlayerProps {
    content: string;
    title?: string;
    mode: 'overlay' | 'fullpage';
    onClose?: () => void;
    initialWpm?: number;
    initialWordsPerChunk?: number;
    initialDisplayMode?: DisplayMode;
    controlsPosition?: 'top' | 'bottom';
    onSettingsChange?: (settings: { wpm?: number; wordsPerChunk?: number; displayMode?: DisplayMode }) => void;
    readType?: ReadType;
    analyticsSource?: SourceType;
}

export function ReadingPlayer({
    content: initialContent,
    title,
    mode,
    onClose,
    initialWpm = 250,
    initialWordsPerChunk = 4,
    initialDisplayMode = 'focus',
    controlsPosition = 'bottom',
    readType,
    analyticsSource,
    onSettingsChange,
}: ReadingPlayerProps) {
    const [content, setContent] = useState(initialContent);
    const [isEditing, setIsEditing] = useState(false);
    const [activePanel, setActivePanel] = useState<'wpm' | 'chunk' | null>(null);
    const [closingPanel, setClosingPanel] = useState<'wpm' | 'chunk' | null>(null);
    const [displayMode, setDisplayModeState] = useState<DisplayMode>(initialDisplayMode);
    const [minHeight, setMinHeight] = useState<number | null>(null);
    const containerRef = useRef<HTMLDivElement>(null);
    const controlsRef = useRef<HTMLDivElement>(null);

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

    // Analytics tracking
    const sessionIdRef = useRef(generateSessionId());
    const hasStartedRef = useRef(false);
    const has90Ref = useRef(false);

    useEffect(() => {
        if (!hasStartedRef.current && readType && analyticsSource) {
            hasStartedRef.current = true;
            sendAnalyticsEvent({
                name: 'session_start',
                params: {
                    session_id: sessionIdRef.current,
                    source: analyticsSource,
                    reading_mode: displayMode,
                    read_type: readType,
                    speed_wpm: wpm,
                },
            });
        }
    }, [readType, analyticsSource, displayMode, wpm]);

    useEffect(() => {
        if (
            !has90Ref.current &&
            readType === 'article' &&
            chunks.length > 0 &&
            currentIndex / chunks.length >= 0.9
        ) {
            has90Ref.current = true;
            sendAnalyticsEvent({
                name: 'reading_complete_90',
                params: {
                    session_id: sessionIdRef.current,
                    reading_mode: displayMode,
                    speed_wpm: wpm,
                },
            });
        }
    }, [currentIndex, chunks.length, readType, displayMode, wpm]);

    // Handle click outside to close settings panels
    useLayoutEffect(() => {
        const handleClickOutside = () => {
            if (activePanel && !closingPanel) {
                setClosingPanel(activePanel);
                setTimeout(() => {
                    setActivePanel(null);
                    setClosingPanel(null);
                }, 150);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, [activePanel, closingPanel]);

    // Wrap setters to also persist to storage
    const setWpm = useCallback((newWpm: number) => {
        setWpmInternal(newWpm);
        onSettingsChange?.({ wpm: newWpm });
        sendAnalyticsEvent({
            name: 'speed_change',
            params: {
                session_id: sessionIdRef.current,
                new_wpm: newWpm,
            },
        });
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

    const handleToggleEdit = useCallback(() => {
        setIsEditing((prev) => !prev);
    }, []);

    const handlePlayPause = useCallback(() => {
        if (isEditing) {
            setIsEditing(false);
        }
        togglePlayPause();
    }, [isEditing, togglePlayPause]);

    useKeyboardControls({
        onTogglePlayPause: handlePlayPause,
        enabled: !isEditing,
    });

    const closePanel = useCallback((panel: 'wpm' | 'chunk') => {
        setClosingPanel(panel);
        setTimeout(() => {
            setActivePanel(null);
            setClosingPanel(null);
        }, 80); // Match animation duration
    }, []);

    const handleOpenChunkSettings = () => {
        if (activePanel === 'chunk') {
            closePanel('chunk');
        } else {
            if (activePanel === 'wpm') {
                closePanel('wpm');
                setTimeout(() => setActivePanel('chunk'), 80);
            } else {
                setActivePanel('chunk');
            }
        }
    };

    const handleOpenWpmSettings = () => {
        if (activePanel === 'wpm') {
            closePanel('wpm');
        } else {
            if (activePanel === 'chunk') {
                closePanel('chunk');
                setTimeout(() => setActivePanel('wpm'), 80);
            } else {
                setActivePanel('wpm');
            }
        }
    };



    // Track the highest height seen during the session to prevent jumping when switching modes
    useLayoutEffect(() => {
        if (containerRef.current) {
            const currentHeight = containerRef.current.offsetHeight;
            if (minHeight === null || currentHeight > minHeight) {
                setMinHeight(currentHeight);
            }
        }
    }, [isEditing, activePanel, isDone, displayMode, minHeight]);

    const isOverlay = mode === 'overlay';

    const controls = (
        <div
            ref={controlsRef}
            className={`reading-player-controls-wrapper ${controlsPosition === 'top' ? 'reading-player-controls-wrapper--top' : ''}`}
            onMouseDown={(e) => e.stopPropagation()}
        >
            {activePanel === 'chunk' && (
                <InlineSettings
                    type="chunk"
                    value={wordsPerChunk}
                    onChange={setWordsPerChunk}
                    isClosing={closingPanel === 'chunk'}
                />
            )}

            {activePanel === 'wpm' && (
                <InlineSettings
                    type="wpm"
                    value={wpm}
                    onChange={setWpm}
                    isClosing={closingPanel === 'wpm'}
                />
            )}

            <ReaderControls
                isPlaying={isPlaying}
                onPlayPause={handlePlayPause}
                onOpenChunkSettings={handleOpenChunkSettings}
                onOpenWpmSettings={handleOpenWpmSettings}
                activePanel={activePanel}
                displayMode={displayMode}
                onToggleDisplayMode={toggleDisplayMode}
                isEditing={isEditing}
                onToggleEdit={handleToggleEdit}
            />
        </div>
    );

    return (
        <div
            ref={containerRef}
            className={`reading-player ${isOverlay ? 'reading-player--overlay' : 'reading-player--fullpage'}`}
            style={isOverlay && minHeight ? { minHeight: `${minHeight}px` } : undefined}
        >
            {/* Header with title and close button */}
            {isOverlay && (
                <div className="reading-player-header">
                    <h1 className="reading-player-title">{title || 'Untitled'}</h1>
                    <button className="reading-player-close" onClick={onClose} title="Close">
                        <X size={20} />
                    </button>
                </div>
            )}

            {controlsPosition === 'top' && controls}

            <div className={`reading-player-content-wrapper ${isPlaying && displayMode === 'context' ? 'reading-player-content-wrapper--playing' : ''}`}>
                {isDone ? (
                    <DoneMessage key="done" onRestart={restart} />
                ) : isEditing && displayMode === 'focus' ? (
                    // Focus mode editing: chunk preview at top, textarea below
                    <div key="editing-focus" className="reader-content--focus-paused">
                        <div className="focus-preview">
                            <span className="focus-preview-chunk">
                                {chunks[currentIndex]?.words.join(' ') || ''}
                            </span>
                        </div>
                        <textarea
                            className="reading-player-textarea focus-context"
                            value={content}
                            onChange={(e) => setContent(e.target.value)}
                            placeholder="Paste or type your text here..."
                            autoFocus
                        />
                    </div>
                ) : isEditing ? (
                    // Context mode editing: just textarea
                    <textarea
                        key="editing"
                        className="reading-player-textarea"
                        value={content}
                        onChange={(e) => setContent(e.target.value)}
                        placeholder="Paste or type your text here..."
                        autoFocus
                    />
                ) : (
                    <ReaderContent
                        key={`reading-${displayMode}`}
                        chunks={chunks}
                        currentIndex={currentIndex}
                        isPaused={!isPlaying}
                        onChunkClick={jumpToChunk}
                        displayMode={displayMode}
                    />
                )}
            </div>

            {controlsPosition === 'bottom' && controls}
        </div>
    );
}
