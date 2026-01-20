import { useEffect, useRef } from 'react';
import type { DisplayMode } from '../../types';

interface ReaderContentProps {
  chunks: string[][];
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

  // Focus mode: show only current chunk when playing, show context when paused
  if (displayMode === 'focus') {
    const currentChunk = chunks[currentIndex];
    const chunkText = currentChunk?.join(' ') || '';

    // When paused, show full content (like context mode) with highlighted chunk centered
    if (isPaused) {
      return (
        <div className="reader-content reader-content--focus reader-content--focus-paused">
          {chunks.map((chunk, index) => {
            const isCurrent = index === currentIndex;
            const text = chunk.join(' ');

            return (
              <span
                key={index}
                ref={isCurrent ? currentChunkRef : null}
                className={`reader-chunk ${isCurrent ? 'reader-chunk--current' : ''} reader-chunk--clickable`}
                onClick={() => onChunkClick(index)}
              >
                {text}{' '}
              </span>
            );
          })}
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
        const chunkText = chunk.join(' ');

        return (
          <span
            key={index}
            ref={isCurrent ? currentChunkRef : null}
            className={`reader-chunk ${isCurrent ? 'reader-chunk--current' : ''} ${
              isPaused ? 'reader-chunk--clickable' : ''
            }`}
            onClick={() => isPaused && onChunkClick(index)}
          >
            {chunkText}{' '}
          </span>
        );
      })}
    </div>
  );
}
