import { RotateCcw } from 'lucide-react';

interface DoneMessageProps {
  onRestart: () => void;
}

export function DoneMessage({ onRestart }: DoneMessageProps) {
  return (
    <div className="done-message">
      <h2 className="done-message-title">Done!</h2>
      {/* <p className="done-message-text">You've finished reading this content.</p> */}
      <button className="done-message-btn" onClick={onRestart}>
        <RotateCcw size={18} />
        Read Again
      </button>
    </div>
  );
}
