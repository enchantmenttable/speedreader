import { useState, useEffect } from 'react';
import { Play, NotebookPen } from 'lucide-react';
import { getSettings } from '../lib/storage';
import type { Settings as SettingsType } from '../types';

export function Popup() {
    const [settings, setSettings] = useState<SettingsType | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        getSettings().then(setSettings);
    }, []);

    // Helper to ensure content script is injected
    const ensureContentScript = async (tabId: number): Promise<boolean> => {
        try {
            await chrome.tabs.sendMessage(tabId, { type: 'PING' });
            return true;
        } catch {
            try {
                await chrome.scripting.executeScript({
                    target: { tabId },
                    files: ['content.js'],
                });
                return true;
            } catch (e) {
                console.error('[WarpReader] Failed to inject content script:', e);
                return false;
            }
        }
    };

    const handleStart = async () => {
        setLoading(true);
        setError(null);
        try {
            const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
            if (!tab?.id) {
                setError('No active tab found');
                return;
            }

            // Check if we can run on this page
            if (tab.url?.startsWith('chrome://') || tab.url?.startsWith('chrome-extension://')) {
                setError('Cannot run on browser pages');
                return;
            }

            // Inject content script if needed
            const injected = await ensureContentScript(tab.id);
            if (!injected) {
                setError('Could not inject into this page');
                return;
            }

            if (settings?.defaultMode === 'overlay') {
                await chrome.tabs.sendMessage(tab.id, { type: 'START_OVERLAY' });
                window.close();
            } else {
                const response = await chrome.tabs.sendMessage(tab.id, { type: 'EXTRACT_CONTENT' });
                if (response?.content) {
                    await chrome.storage.session.set({ pendingContent: response.content });
                    await chrome.runtime.openOptionsPage();
                    window.close();
                } else {
                    setError('Could not extract content from this page');
                }
            }
        } catch {
            setError('Failed to connect. Try refreshing the page.');
        } finally {
            setLoading(false);
        }
    };

    const handleOpenOptions = () => {
        chrome.runtime.openOptionsPage();
        window.close();
    };

    return (
        <div className="popup">
            <h1 className="popup-title">Warp Reader</h1>

            <button
                className="popup-btn popup-btn-primary"
                onClick={handleStart}
                disabled={loading || !settings}
            >
                <Play size={18} />
                {loading ? 'Starting...' : 'Read current page'}
            </button>

            <button
                className="popup-btn popup-btn-secondary"
                onClick={handleOpenOptions}
            >
                <NotebookPen size={18} />
                Read your text
            </button>

            {error && <p className="popup-error">{error}</p>}
        </div>
    );
}
