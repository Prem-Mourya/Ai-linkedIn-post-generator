const STORAGE_KEYS = {
  API_KEY: 'linkedin_post_gen_api_key',
  HISTORY: 'linkedin_post_gen_history',
  PREFERENCES: 'linkedin_post_gen_preferences'
};

export function getApiKey() {
  return localStorage.getItem(STORAGE_KEYS.API_KEY) || '';
}

export function setApiKey(key) {
  localStorage.setItem(STORAGE_KEYS.API_KEY, key);
}

export function getHistory() {
  try {
    const data = localStorage.getItem(STORAGE_KEYS.HISTORY);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

export function saveToHistory(post, input, tone) {
  const history = getHistory();
  const item = {
    id: Date.now().toString(),
    post,
    input,
    tone,
    createdAt: new Date().toISOString()
  };
  history.unshift(item);
  const trimmed = history.slice(0, 20);
  localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(trimmed));
  return trimmed;
}

export function deleteFromHistory(id) {
  const history = getHistory();
  const filtered = history.filter(item => item.id !== id);
  localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(filtered));
  return filtered;
}

export function clearHistory() {
  localStorage.removeItem(STORAGE_KEYS.HISTORY);
  return [];
}

export function getPreferences() {
  try {
    const data = localStorage.getItem(STORAGE_KEYS.PREFERENCES);
    return data ? JSON.parse(data) : { tone: 'educational' };
  } catch {
    return { tone: 'educational' };
  }
}

export function savePreferences(prefs) {
  localStorage.setItem(STORAGE_KEYS.PREFERENCES, JSON.stringify(prefs));
}
