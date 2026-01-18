import { useEffect } from 'react';

interface UseKeyboardControlsOptions {
  onTogglePlayPause: () => void;
  enabled?: boolean;
}

export function useKeyboardControls({
  onTogglePlayPause,
  enabled = true,
}: UseKeyboardControlsOptions) {
  useEffect(() => {
    if (!enabled) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      // Spacebar to toggle play/pause
      if (event.code === 'Space') {
        // Prevent scrolling
        event.preventDefault();
        event.stopPropagation();
        onTogglePlayPause();
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [onTogglePlayPause, enabled]);
}
