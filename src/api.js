const OPENROUTER_API_URL = 'https://openrouter.ai/api/v1/chat/completions';
const MODEL = 'openai/gpt-4o-mini';

export async function generatePost(apiKey, messages) {
  if (!apiKey) {
    throw new Error('API_KEY_MISSING');
  }

  const response = await fetch(OPENROUTER_API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`,
      'HTTP-Referer': window.location.origin,
      'X-Title': 'LinkedIn Post Generator'
    },
    body: JSON.stringify({
      model: MODEL,
      messages,
      max_tokens: 1024
    })
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    if (response.status === 401) {
      throw new Error('API_KEY_INVALID');
    } else if (response.status === 429) {
      throw new Error('RATE_LIMITED');
    } else if (response.status === 503) {
      throw new Error('MODEL_OVERLOADED');
    } else {
      throw new Error(error.error?.message || `API_ERROR_${response.status}`);
    }
  }

  const data = await response.json();
  let content = data.choices[0].message.content;
  content = content.replace(/\*\*(.*?)\*\*/g, '$1');
  content = content.replace(/\*(.*?)\*/g, '$1');
  content = content.replace(/__(.*?)__/g, '$1');
  content = content.replace(/_(.*?)_/g, '$1');
  content = content.replace(/`(.*?)`/g, '$1');
  content = content.replace(/^#{1,6}\s+/gm, '');
  return content.trim();
}
