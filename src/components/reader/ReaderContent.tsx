import { useEffect, useRef } from 'react';

interface ReaderContentProps {
  chunks: string[][];
  currentIndex: number;
  isPaused: boolean;
  onChunkClick: (index: number) => void;
}

export function ReaderContent({
  chunks,
  currentIndex,
  isPaused,
  onChunkClick,
}: ReaderContentProps) {
  const currentChunkRef = useRef<HTMLSpanElement>(null);

  // Auto-scroll to keep current chunk centered
  useEffect(() => {
    currentChunkRef.current?.scrollIntoView({
      block: 'center',
      behavior: 'smooth',
    });
  }, [currentIndex]);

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
