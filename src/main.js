import './style.css';
import { generatePost } from './api';
import { buildSystemPrompt, buildUserMessages, buildMessages } from './prompt';
import {
  getApiKey,
  setApiKey,
  getHistory,
  saveToHistory,
  deleteFromHistory,
  clearHistory,
  getPreferences,
  savePreferences
} from './storage';
import {
  copyToClipboard,
  countWords,
  countChars,
  formatTimeAgo,
  truncate,
  showToast,
  showLoading,
  showPlaceholder,
  showOutput,
  formatPost
} from './utils';

let currentTone = 'educational';
let currentOutput = '';
let isGenerating = false;

document.addEventListener('DOMContentLoaded', () => {
  if (window.lucide) {
    window.lucide.createIcons();
  }
  initApp();
});

function initApp() {
  const prefs = getPreferences();
  currentTone = prefs.tone || 'educational';

  const apiKey = getApiKey();
  const apiKeyInput = document.getElementById('api-key-input');
  if (apiKey) {
    apiKeyInput.value = apiKey;
  }

  setActiveTone(currentTone);
  renderHistory();
  bindEvents();
}

function bindEvents() {
  const postInput = document.getElementById('post-input');
  const wordCount = document.getElementById('word-count');
  const generateBtn = document.getElementById('generate-btn');
  const copyBtn = document.getElementById('copy-btn');
  const regenerateBtn = document.getElementById('regenerate-btn');
  const saveBtn = document.getElementById('save-btn');
  const settingsBtn = document.getElementById('settings-btn');
  const settingsModal = document.getElementById('settings-modal');
  const modalClose = document.getElementById('modal-close');
  const apiKeyInput = document.getElementById('api-key-input');
  const toggleApiVisibility = document.getElementById('toggle-api-visibility');
  const clearHistoryBtn = document.getElementById('clear-history-btn');
  const historyToggle = document.getElementById('history-toggle');

  postInput.addEventListener('input', () => {
    wordCount.textContent = `${countWords(postInput.value)} words`;
  });

  document.querySelectorAll('.tone-pill').forEach(pill => {
    pill.addEventListener('click', () => {
      setActiveTone(pill.dataset.tone);
    });
  });

  generateBtn.addEventListener('click', handleGenerate);

  postInput.addEventListener('keydown', (e) => {
    if (e.ctrlKey && e.key === 'Enter') {
      e.preventDefault();
      handleGenerate();
    }
  });

  copyBtn.addEventListener('click', async () => {
    if (!currentOutput) return;
    await copyToClipboard(currentOutput);
    showToast('Copied to clipboard!', 'success');
  });

  regenerateBtn.addEventListener('click', handleGenerate);

  saveBtn.addEventListener('click', () => {
    if (!currentOutput || !postInput.value.trim()) return;
    const history = saveToHistory(currentOutput, postInput.value.trim(), currentTone);
    renderHistory();
    showToast('Post saved to history!', 'success');
  });

  settingsBtn.addEventListener('click', () => {
    settingsModal.classList.remove('hidden');
  });

  modalClose.addEventListener('click', () => {
    settingsModal.classList.add('hidden');
  });

  settingsModal.addEventListener('click', (e) => {
    if (e.target === settingsModal) {
      settingsModal.classList.add('hidden');
    }
  });

  apiKeyInput.addEventListener('input', () => {
    setApiKey(apiKeyInput.value.trim());
  });

  toggleApiVisibility.addEventListener('click', () => {
    const isPassword = apiKeyInput.type === 'password';
    apiKeyInput.type = isPassword ? 'text' : 'password';
    const icon = toggleApiVisibility.querySelector('svg') || toggleApiVisibility.querySelector('[data-lucide]');
    if (window.lucide) {
      toggleApiVisibility.innerHTML = isPassword
        ? '<i data-lucide="eye-off"></i>'
        : '<i data-lucide="eye"></i>';
      window.lucide.createIcons();
    }
  });

  clearHistoryBtn.addEventListener('click', () => {
    if (confirm('Are you sure you want to clear all history? This cannot be undone.')) {
      clearHistory();
      renderHistory();
      showToast('History cleared', 'info');
    }
  });

  historyToggle.addEventListener('click', () => {
    const content = document.getElementById('history-content');
    const isCollapsed = content.classList.contains('collapsed');
    content.classList.toggle('collapsed', !isCollapsed);
    content.classList.toggle('expanded', isCollapsed);
    historyToggle.setAttribute('aria-expanded', isCollapsed);
  });
}

function setActiveTone(tone) {
  currentTone = tone;
  savePreferences({ tone });
  document.querySelectorAll('.tone-pill').forEach(pill => {
    pill.classList.toggle('active', pill.dataset.tone === tone);
  });
}

async function handleGenerate() {
  const postInput = document.getElementById('post-input');
  const outputContainer = document.getElementById('output-container');
  const generateBtn = document.getElementById('generate-btn');
  const copyBtn = document.getElementById('copy-btn');
  const regenerateBtn = document.getElementById('regenerate-btn');
  const saveBtn = document.getElementById('save-btn');
  const charCount = document.getElementById('char-count');

  const input = postInput.value.trim();
  if (!input) {
    showToast('Please enter an idea or topic first', 'error');
    postInput.focus();
    return;
  }

  const apiKey = getApiKey();
  if (!apiKey) {
    showToast('Please add your OpenRouter API key in Settings', 'error');
    document.getElementById('settings-modal').classList.remove('hidden');
    return;
  }

  if (isGenerating) return;
  isGenerating = true;

  generateBtn.disabled = true;
  generateBtn.querySelector('span').textContent = 'Generating...';
  showLoading(outputContainer);
  setOutputButtons(false);

  try {
    const systemPrompt = buildSystemPrompt(currentTone);
    const userMessages = buildUserMessages(input);
    const messages = buildMessages(systemPrompt, userMessages);

    const result = await generatePost(apiKey, messages);
    const formatted = formatPost(result);
    currentOutput = formatted;

    showOutput(outputContainer, formatted);
    charCount.textContent = countChars(formatted).toLocaleString();
    charCount.parentElement.classList.toggle('over-limit', countChars(formatted) > 3000);
    setOutputButtons(true);

  } catch (error) {
    const message = getErrorMessage(error.message);
    showToast(message, 'error');
    showPlaceholder(outputContainer);
    setOutputButtons(false);
    charCount.textContent = '0';
  } finally {
    isGenerating = false;
    generateBtn.disabled = false;
    generateBtn.querySelector('span').textContent = 'Generate Post';
  }
}

function setOutputButtons(enabled) {
  document.getElementById('copy-btn').disabled = !enabled;
  document.getElementById('regenerate-btn').disabled = !enabled;
  document.getElementById('save-btn').disabled = !enabled;
}

function getErrorMessage(code) {
  const messages = {
    'API_KEY_MISSING': 'API key is required. Add it in Settings.',
    'API_KEY_INVALID': 'Invalid API key. Please check and try again.',
    'RATE_LIMITED': 'Rate limited. Please wait a moment and try again.',
    'MODEL_OVERLOADED': 'Model is overloaded. Please try again in a moment.',
  };
  return messages[code] || `Something went wrong: ${code}`;
}

function renderHistory() {
  const historyList = document.getElementById('history-list');
  const history = getHistory();

  if (history.length === 0) {
    historyList.innerHTML = '<div class="history-empty"><p>No saved posts yet</p></div>';
    return;
  }

  historyList.innerHTML = history.map(item => `
    <div class="history-item" data-id="${item.id}">
      <div class="history-item-content">
        <div class="history-item-preview">${escapeHtml(truncate(item.post, 80))}</div>
        <div class="history-item-meta">${formatTimeAgo(item.createdAt)} · ${item.tone}</div>
      </div>
      <div class="history-item-actions">
        <button class="history-item-btn load" data-id="${item.id}" title="Load post">
          <i data-lucide="arrow-up-left"></i>
        </button>
        <button class="history-item-btn delete" data-id="${item.id}" title="Delete">
          <i data-lucide="trash-2"></i>
        </button>
      </div>
    </div>
  `).join('');

  if (window.lucide) {
    window.lucide.createIcons();
  }

  historyList.querySelectorAll('.history-item-btn.load').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const id = btn.dataset.id;
      loadHistoryItem(id);
    });
  });

  historyList.querySelectorAll('.history-item-btn.delete').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const id = btn.dataset.id;
      deleteFromHistory(id);
      renderHistory();
      showToast('Post deleted', 'info');
    });
  });

  historyList.querySelectorAll('.history-item').forEach(item => {
    item.addEventListener('click', () => {
      const id = item.dataset.id;
      loadHistoryItem(id);
    });
  });
}

function loadHistoryItem(id) {
  const history = getHistory();
  const item = history.find(h => h.id === id);
  if (!item) return;

  currentOutput = item.post;
  document.getElementById('post-input').value = item.input;
  document.getElementById('word-count').textContent = `${countWords(item.input)} words`;

  const outputContainer = document.getElementById('output-container');
  showOutput(outputContainer, item.post);

  const charCount = document.getElementById('char-count');
  charCount.textContent = countChars(item.post).toLocaleString();
  charCount.parentElement.classList.toggle('over-limit', countChars(item.post) > 3000);

  setOutputButtons(true);
  setActiveTone(item.tone);
  showToast('Post loaded from history', 'info');
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}
