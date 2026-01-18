import { useState, useEffect } from 'react';
import { getSettings } from '../lib/storage';
import type { Settings } from '../types';

interface UseSettingsReturn {
  settings: Settings | null;
  loading: boolean;
}

export function useSettings(): UseSettingsReturn {
  const [settings, setSettings] = useState<Settings | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getSettings()
      .then(setSettings)
      .finally(() => setLoading(false));
  }, []);

  return { settings, loading };
}
