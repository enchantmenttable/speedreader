import { useState, useEffect, useCallback, useRef } from 'react';
import { chunkText, calculateInterval, type Chunk } from '../lib/chunker';

interface UseReadingPlayerOptions {
  content: string;
  initialWpm?: number;
  initialWordsPerChunk?: number;
}

interface UseReadingPlayerReturn {
  chunks: Chunk[];
  currentIndex: number;
  isPlaying: boolean;
  isDone: boolean;
  wpm: number;
  wordsPerChunk: number;
  play: () => void;
  pause: () => void;
  togglePlayPause: () => void;
  jumpToChunk: (index: number) => void;
  setWpm: (wpm: number) => void;
  setWordsPerChunk: (count: number) => void;
  restart: () => void;
}

export function useReadingPlayer({
  content,
  initialWpm = 250,
  initialWordsPerChunk = 3,
}: UseReadingPlayerOptions): UseReadingPlayerReturn {
  const [chunks, setChunks] = useState<Chunk[]>(() =>
    chunkText(content, initialWordsPerChunk)
  );
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isDone, setIsDone] = useState(false);
  const [wpm, setWpmState] = useState(initialWpm);
  const [wordsPerChunk, setWordsPerChunkState] = useState(initialWordsPerChunk);

  // Refs for timer management
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const expectedTimeRef = useRef<number>(0);

  // Clear timer on cleanup
  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, []);

  // Rechunk when words per chunk changes
  useEffect(() => {
    const newChunks = chunkText(content, wordsPerChunk);
    setChunks(newChunks);

    // Adjust current index proportionally
    const progressRatio = currentIndex / Math.max(chunks.length - 1, 1);
    const newIndex = Math.min(
      Math.floor(progressRatio * (newChunks.length - 1)),
      newChunks.length - 1
    );
    setCurrentIndex(Math.max(0, newIndex));
  }, [content, wordsPerChunk]);

  // Self-correcting timer for accurate WPM
  const tick = useCallback(() => {
    setCurrentIndex((prev) => {
      const nextIndex = prev + 1;
      if (nextIndex >= chunks.length) {
        setIsDone(true);
        setIsPlaying(false);
        return prev;
      }
      return nextIndex;
    });

    // Schedule next tick with drift correction
    const now = Date.now();
    const drift = now - expectedTimeRef.current;
    const interval = calculateInterval(wpm, wordsPerChunk);
    expectedTimeRef.current += interval;

    timerRef.current = setTimeout(tick, Math.max(0, interval - drift));
  }, [chunks.length, wpm, wordsPerChunk]);

  // Start/stop timer based on isPlaying
  useEffect(() => {
    if (isPlaying && !isDone) {
      const interval = calculateInterval(wpm, wordsPerChunk);
      expectedTimeRef.current = Date.now() + interval;
      timerRef.current = setTimeout(tick, interval);
    } else {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    }

    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [isPlaying, isDone, tick, wpm, wordsPerChunk]);

  const play = useCallback(() => {
    if (!isDone) {
      setIsPlaying(true);
    }
  }, [isDone]);

  const pause = useCallback(() => {
    setIsPlaying(false);
  }, []);

  const togglePlayPause = useCallback(() => {
    if (isPlaying) {
      pause();
    } else {
      play();
    }
  }, [isPlaying, play, pause]);

  const jumpToChunk = useCallback(
    (index: number) => {
      if (!isPlaying && index >= 0 && index < chunks.length) {
        setCurrentIndex(index);
        if (isDone) {
          setIsDone(false);
        }
      }
    },
    [isPlaying, chunks.length, isDone]
  );

  const setWpm = useCallback((newWpm: number) => {
    setWpmState(Math.max(50, Math.min(1000, newWpm)));
  }, []);

  const setWordsPerChunk = useCallback((count: number) => {
    setWordsPerChunkState(Math.max(1, Math.min(10, count)));
  }, []);

  const restart = useCallback(() => {
    setCurrentIndex(0);
    setIsDone(false);
    setIsPlaying(false);
  }, []);

  return {
    chunks,
    currentIndex,
    isPlaying,
    isDone,
    wpm,
    wordsPerChunk,
    play,
    pause,
    togglePlayPause,
    jumpToChunk,
    setWpm,
    setWordsPerChunk,
    restart,
  };
}
