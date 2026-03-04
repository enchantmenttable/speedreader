import type { AnalyticsEvent } from '../types';

export function generateSessionId(): string {
  return `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
}

export function sendAnalyticsEvent(event: AnalyticsEvent): void {
  chrome.runtime.sendMessage({ type: 'ANALYTICS_EVENT', event }).catch(() => {
    // Silently ignore — analytics should never break UX
  });
}
