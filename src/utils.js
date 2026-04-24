const BOLD_MAP = {
  A: '𝐀', B: '𝐁', C: '𝐂', D: '𝐃', E: '𝐄', F: '𝐅', G: '𝐆', H: '𝐇', I: '𝐈',
  J: '𝐉', K: '𝐊', L: '𝐋', M: '𝐌', N: '𝐍', O: '𝐎', P: '𝐏', Q: '𝐐', R: '𝐑',
  S: '𝐒', T: '𝐓', U: '𝐔', V: '𝐕', W: '𝐖', X: '𝐗', Y: '𝐘', Z: '𝐙',
  a: '𝐚', b: '𝐛', c: '𝐜', d: '𝐝', e: '𝐞', f: '𝐟', g: '𝐠', h: '𝐡', i: '𝐢',
  j: '𝐣', k: '𝐤', l: '𝐥', m: '𝐦', n: '𝐧', o: '𝐨', p: '𝐩', q: '𝐪', r: '𝐫',
  s: '𝐬', t: '𝐭', u: '𝐮', v: '𝐯', w: '𝐰', x: '𝐱', y: '𝐲', z: '𝐳',
  '0': '𝟎', '1': '𝟏', '2': '𝟐', '3': '𝟑', '4': '𝟒',
  '5': '𝟓', '6': '𝟔', '7': '𝟕', '8': '𝟖', '9': '𝟗'
};

function toBold(text) {
  return text.split('').map(c => BOLD_MAP[c] || c).join('');
}

const EMOJI_MAP = {
  hook: ['🚨', '⚡', '🔥', '💡', '📢'],
  insight: ['👉', '💡', '🎯', '✨', '🔑'],
  list: ['•', '→', '▸', '◆'],
  cta: ['👇', '💬', '🤔', '👀'],
  transition: ['Here', 'But', 'So', 'Now', 'Why', 'What', 'How']
};

function pickRandom(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

export function formatPost(text) {
  if (!text) return '';

  const lines = text.split('\n');
  const formatted = [];
  let inList = false;
  let isFirstContentLine = true;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();

    if (!line) {
      formatted.push('');
      inList = false;
      continue;
    }

    if (isFirstContentLine) {
      formatted.push(toBold(line));
      isFirstContentLine = false;
      continue;
    }

    const isListItem = /^[-•→▸◆\d.)/]/.test(line);
    const isTransition = EMOJI_MAP.transition.some(t => line.startsWith(t));

    if (isListItem) {
      if (!inList) {
        formatted.push(pickRandom(EMOJI_MAP.insight));
        inList = true;
      }
      const cleaned = line.replace(/^[-•→▸◆\d.)/]+\s*/, '');
      formatted.push(`  ${pickRandom(EMOJI_MAP.list)} ${cleaned}`);
    } else if (isTransition && i > 2) {
      formatted.push('');
      formatted.push(line);
    } else {
      formatted.push(line);
    }
  }

  const result = formatted.join('\n').replace(/\n{3,}/g, '\n\n');

  const lastLine = result.trim().split('\n').pop();
  if (/[?]$/.test(lastLine) && !result.endsWith(' 👇')) {
    return result + '\n\n' + pickRandom(EMOJI_MAP.cta);
  }

  return result;
}

export function copyToClipboard(text) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    return navigator.clipboard.writeText(text);
  }
  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.style.position = 'fixed';
  textarea.style.opacity = '0';
  document.body.appendChild(textarea);
  textarea.select();
  document.execCommand('copy');
  document.body.removeChild(textarea);
  return Promise.resolve();
}

export function countWords(text) {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).length;
}

export function countChars(text) {
  return text.length;
}

export function formatTimeAgo(isoString) {
  const now = new Date();
  const date = new Date(isoString);
  const seconds = Math.floor((now - date) / 1000);

  if (seconds < 60) return 'just now';
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
  return `${Math.floor(seconds / 86400)}d ago`;
}

export function truncate(text, maxLength) {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength) + '...';
}

export function showToast(message, type = 'info') {
  const container = document.getElementById('toast-container');
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.textContent = message;
  container.appendChild(toast);

  setTimeout(() => {
    toast.classList.add('removing');
    toast.addEventListener('animationend', () => toast.remove());
  }, 3000);
}

export function showLoading(container) {
  container.innerHTML = `
    <div class="loading-lines">
      <div class="loading-line loading-shimmer"></div>
      <div class="loading-line loading-shimmer"></div>
      <div class="loading-line loading-shimmer"></div>
      <div class="loading-line loading-shimmer"></div>
      <div class="loading-line loading-shimmer"></div>
    </div>
  `;
}

export function showPlaceholder(container) {
  container.innerHTML = `
    <div class="output-placeholder">
      <i data-lucide="message-square" class="placeholder-icon"></i>
      <p>Your generated LinkedIn post will appear here</p>
    </div>
  `;
  if (window.lucide) {
    window.lucide.createIcons();
  }
}

export function showOutput(container, text) {
  container.innerHTML = `<div class="output-content"></div>`;
  const contentEl = container.querySelector('.output-content');
  contentEl.textContent = text;
}
