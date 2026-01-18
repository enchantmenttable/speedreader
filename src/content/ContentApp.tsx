import { ReadingPlayer } from '../components/reader/ReadingPlayer';

interface ContentAppProps {
  content: string;
  initialWpm: number;
  initialWordsPerChunk: number;
  onClose: () => void;
}

export function ContentApp({
  content,
  initialWpm,
  initialWordsPerChunk,
  onClose,
}: ContentAppProps) {
  return (
    <>
      <div className="overlay-backdrop" onClick={onClose} />
      <ReadingPlayer
        content={content}
        mode="overlay"
        onClose={onClose}
        initialWpm={initialWpm}
        initialWordsPerChunk={initialWordsPerChunk}
      />
    </>
  );
}
