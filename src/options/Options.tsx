import { useState, useEffect, useCallback } from 'react';
import { useSettings } from '../hooks/useSettings';
import { ReadingPlayer } from '../components/reader/ReadingPlayer';
import type { ExtractedContent, DisplayMode } from '../types';

export function Options() {
  const { settings, loading, updateSettings } = useSettings();
  const [pendingContent, setPendingContent] = useState<ExtractedContent | null>(null);
  const [pastedText, setPastedText] = useState('');
  const [isReading, setIsReading] = useState(false);

  useEffect(() => {
    // Check for pending content from overlay mode redirect
    chrome.storage.session.get('pendingContent').then((result) => {
      if (result.pendingContent) {
        setPendingContent(result.pendingContent as ExtractedContent);
        setIsReading(true);
        chrome.storage.session.remove('pendingContent');
      }
    });
  }, []);

  const handleStartReading = () => {
    if (!pastedText.trim()) return;
    setPendingContent({
      title: 'Pasted Content',
      content: pastedText,
      textContent: pastedText,
      length: pastedText.length,
    });
    setIsReading(true);
  };

  const handleCloseReader = () => {
    setIsReading(false);
    setPendingContent(null);
  };

  const handleSettingsChange = useCallback((changes: { wpm?: number; wordsPerChunk?: number; displayMode?: DisplayMode }) => {
    if (changes.wpm !== undefined) {
      updateSettings({ defaultWpm: changes.wpm });
    }
    if (changes.wordsPerChunk !== undefined) {
      updateSettings({ defaultWordsPerChunk: changes.wordsPerChunk });
    }
    if (changes.displayMode !== undefined) {
      updateSettings({ defaultDisplayMode: changes.displayMode });
    }
  }, [updateSettings]);

  if (loading || !settings) {
    return <div className="options-loading">Loading...</div>;
  }

  if (isReading && pendingContent) {
    return (
      <div className="options-reader">
        <ReadingPlayer
          content={pendingContent.textContent}
          mode="fullpage"
          onClose={handleCloseReader}
          initialWpm={settings.defaultWpm}
          initialWordsPerChunk={settings.defaultWordsPerChunk}
          initialDisplayMode={settings.defaultDisplayMode}
          onSettingsChange={handleSettingsChange}
        />
      </div>
    );
  }

  return (
    <div className="options">
      <h1 className="options-title">SpeedReader Settings</h1>

      <section className="options-section">
        <h2>Default Settings</h2>

        <div className="options-field">
          <label htmlFor="mode">Default Mode</label>
          <select
            id="mode"
            value={settings.defaultMode}
            onChange={(e) =>
              updateSettings({ defaultMode: e.target.value as 'overlay' | 'fullpage' })
            }
          >
            <option value="overlay">Overlay (popup on page)</option>
            <option value="fullpage">Full Page (dedicated reader)</option>
          </select>
        </div>

        <div className="options-field">
          <label htmlFor="wpm">Words Per Minute (WPM)</label>
          <input
            type="number"
            id="wpm"
            min="50"
            max="1000"
            value={settings.defaultWpm}
            onChange={(e) =>
              updateSettings({ defaultWpm: parseInt(e.target.value) || 250 })
            }
          />
        </div>

        <div className="options-field">
          <label htmlFor="chunk">Words Per Chunk</label>
          <input
            type="number"
            id="chunk"
            min="1"
            max="10"
            value={settings.defaultWordsPerChunk}
            onChange={(e) =>
              updateSettings({ defaultWordsPerChunk: parseInt(e.target.value) || 3 })
            }
          />
        </div>

        <p className="options-hint">Settings are saved automatically.</p>
      </section>

      <section className="options-section">
        <h2>Paste Content</h2>
        <p className="options-hint">Paste any text below to start speed reading.</p>

        <textarea
          className="options-textarea"
          placeholder="Paste your text here..."
          value={pastedText}
          onChange={(e) => setPastedText(e.target.value)}
          rows={10}
        />

        <button
          className="options-btn options-btn-primary"
          onClick={handleStartReading}
          disabled={!pastedText.trim()}
        >
          Start Reading
        </button>
      </section>
    </div>
  );
}
