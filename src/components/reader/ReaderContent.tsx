import { useEffect, useRef } from 'react';
import type { DisplayMode } from '../../types';
import type { Chunk } from '../../lib/chunker';

interface ReaderContentProps {
    chunks: Chunk[];
    currentIndex: number;
    isPaused: boolean;
    onChunkClick: (index: number) => void;
    displayMode: DisplayMode;
}

export function ReaderContent({
    chunks,
    currentIndex,
    isPaused,
    onChunkClick,
    displayMode,
}: ReaderContentProps) {
    const currentChunkRef = useRef<HTMLSpanElement>(null);

    // Auto-scroll to keep current chunk centered (in context mode, or focus mode when paused)
    useEffect(() => {
        if (displayMode === 'context' || (displayMode === 'focus' && isPaused)) {
            currentChunkRef.current?.scrollIntoView({
                block: 'center',
                behavior: 'smooth',
            });
        }
    }, [currentIndex, displayMode, isPaused]);

    // Focus mode: show only current chunk when playing, show two-section layout when paused
    if (displayMode === 'focus') {
        const currentChunk = chunks[currentIndex];
        const chunkText = currentChunk?.words.join(' ') || '';

        // When paused, show two-section layout: chunk preview at top, full context below
        if (isPaused) {
            return (
                <div className="reader-content reader-content--focus-paused">
                    {/* Top section: Current chunk prominently displayed */}
                    <div className="focus-preview">
                        <span className="focus-preview-chunk">
                            {chunkText}
                        </span>
                    </div>

                    {/* Bottom section: Full text context */}
                    <div className="focus-context">
                        {chunks.map((chunk, index) => {
                            const isCurrent = index === currentIndex;
                            const text = chunk.words.join(' ');

                            return (
                                <span key={index}>
                                    {chunk.startsNewParagraph && index > 0 && (
                                        <span className={`reader-paragraph-break ${chunk.isLargeBreak ? 'reader-paragraph-break--large' : ''}`} />
                                    )}
                                    <span
                                        ref={isCurrent ? currentChunkRef : null}
                                        className={`reader-chunk ${isCurrent ? 'reader-chunk--current' : ''} reader-chunk--clickable`}
                                        onClick={() => onChunkClick(index)}
                                    >
                                        {text}
                                    </span>{' '}
                                </span>
                            );
                        })}
                    </div>
                </div>
            );
        }

        // When playing, show only the current chunk
        return (
            <div className="reader-content reader-content--focus">
                <span className="reader-chunk reader-chunk--current reader-chunk--focus-single">
                    {chunkText}
                </span>
            </div>
        );
    }

    // Context mode: show all chunks with current highlighted
    return (
        <div className="reader-content">
            {chunks.map((chunk, index) => {
                const isCurrent = index === currentIndex;
                const chunkText = chunk.words.join(' ');

                return (
                    <span key={index}>
                        {chunk.startsNewParagraph && index > 0 && (
                            <span className={`reader-paragraph-break ${chunk.isLargeBreak ? 'reader-paragraph-break--large' : ''}`} />
                        )}
                        <span
                            ref={isCurrent ? currentChunkRef : null}
                            className={`reader-chunk ${isCurrent ? 'reader-chunk--current' : ''} ${isPaused ? 'reader-chunk--clickable' : ''
                                }`}
                            onClick={() => isPaused && onChunkClick(index)}
                        >
                            {chunkText}
                        </span>{' '}
                    </span>
                );
            })}
        </div>
    );
}
