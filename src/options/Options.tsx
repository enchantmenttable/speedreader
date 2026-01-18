import { useState, useEffect } from 'react';
import { Save } from 'lucide-react';
import { getSettings, saveSettings } from '../lib/storage';
import { ReadingPlayer } from '../components/reader/ReadingPlayer';
import type { Settings, ExtractedContent } from '../types';

export function Options() {
  const [settings, setSettings] = useState<Settings | null>(null);
  const [pendingContent, setPendingContent] = useState<ExtractedContent | null>(null);
  const [pastedText, setPastedText] = useState('');
  const [isReading, setIsReading] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    getSettings().then(setSettings);

    // Check for pending content from overlay mode redirect
    chrome.storage.session.get('pendingContent').then((result) => {
      if (result.pendingContent) {
        setPendingContent(result.pendingContent as ExtractedContent);
        setIsReading(true);
        chrome.storage.session.remove('pendingContent');
      }
    });
  }, []);

  const handleSave = async () => {
    if (!settings) return;
    await saveSettings(settings);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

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

  if (!settings) {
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
              setSettings({ ...settings, defaultMode: e.target.value as 'overlay' | 'fullpage' })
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
              setSettings({ ...settings, defaultWpm: parseInt(e.target.value) || 250 })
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
              setSettings({ ...settings, defaultWordsPerChunk: parseInt(e.target.value) || 3 })
            }
          />
        </div>

        <button className="options-btn" onClick={handleSave}>
          <Save size={18} />
          {saved ? 'Saved!' : 'Save Settings'}
        </button>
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
