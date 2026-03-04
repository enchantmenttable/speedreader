import { useState, useCallback, useEffect } from 'react';
import { useSettings } from '../hooks/useSettings';
import { ReadingPlayer } from '../components/reader/ReadingPlayer';
import type { DisplayMode, ReadType } from '../types';
import '../styles/reader.css';

const SAMPLE_TEXT = `Welcome to Warp Reader!

This is a sample text to help you get started. You can click the Book icon 📖 to edit this text or paste your own content.

Peripheral vision reading is a technique that helps you read faster while maintaining comprehension. By displaying text in chunks, your eyes don't need to move across the page, reducing the time spent on eye movements.

Try adjusting the Words per Minute and Words per Chunk settings to find what works best for you. Most people start around 250 WPM and gradually increase as they get comfortable.

Press the Play button ▶️ to start reading, or use the Spacebar as a shortcut. When paused, you can click on any chunk to jump to that position.`;

export function Options() {
    const { settings, loading, updateSettings } = useSettings();
    const [content, setContent] = useState(SAMPLE_TEXT);
    const [readType, setReadType] = useState<ReadType>('selection');

    // Check for pending content from overlay mode redirect
    useEffect(() => {
        chrome.storage.session.get('pendingContent').then((result) => {
            if (result.pendingContent) {
                const pending = result.pendingContent as { textContent: string };
                setContent(pending.textContent);
                setReadType('article');
                chrome.storage.session.remove('pendingContent');
            }
        });
    }, []);

    const handleSettingsChange = useCallback((newSettings: { wpm?: number; wordsPerChunk?: number; displayMode?: DisplayMode }) => {
        const updates: any = {};
        if (newSettings.wpm !== undefined) updates.defaultWpm = newSettings.wpm;
        if (newSettings.wordsPerChunk !== undefined) updates.defaultWordsPerChunk = newSettings.wordsPerChunk;
        if (newSettings.displayMode !== undefined) updates.defaultDisplayMode = newSettings.displayMode;

        if (Object.keys(updates).length > 0) {
            updateSettings(updates);
        }
    }, [updateSettings]);

    if (loading || !settings) {
        return <div className="options-loading">Loading...</div>;
    }

    return (
        <div className="options-page">
            <ReadingPlayer
                content={content}
                mode="fullpage"
                initialWpm={settings.defaultWpm}
                initialWordsPerChunk={settings.defaultWordsPerChunk}
                initialDisplayMode={settings.defaultDisplayMode}
                onSettingsChange={handleSettingsChange}
                readType={readType}
                analyticsSource="options"
            />
        </div>
    );
}
