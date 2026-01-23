import type { Settings } from '../types';

export const DEFAULT_SETTINGS: Settings = {
    defaultMode: 'overlay',
    defaultWpm: 250,
    defaultWordsPerChunk: 4,
    defaultDisplayMode: 'focus',
};

export async function getSettings(): Promise<Settings> {
    const result = await chrome.storage.sync.get('settings');
    if (result.settings) {
        return result.settings as Settings;
    }
    return DEFAULT_SETTINGS;
}

export async function saveSettings(settings: Partial<Settings>): Promise<void> {
    const current = await getSettings();
    await chrome.storage.sync.set({
        settings: { ...current, ...settings },
    });
}
