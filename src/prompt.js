const TONE = {
  educational: 'Educational: teach clearly, use examples, actionable takeaways.',
  storytelling: 'Storytelling: start with a scenario/anecdote, build tension, resolve.',
  growth: 'Personal growth: be vulnerable, share lessons, inspire reflection.',
  tech: 'Professional/technical: be authoritative, precise, use practical insights.'
};

export function buildSystemPrompt(tone) {
  return `Write a LinkedIn post. Max 3000 chars.

Rules:
1. Hook: strong first line (curiosity/contradiction)
2. Short paragraphs (1-2 lines), blank lines between
3. No hashtags
4. Flow: Hook → Context → Insight → CTA
5. Write like a real human talking to a friend. Use simple, everyday words. No fancy vocabulary.
6. Sound imperfect: use contractions (don't, can't, it's), occasional sentence fragments, natural pauses
7. Be specific: use real numbers, personal framing ("I noticed", "Here's what I think")
8. Varied sentence length. Mix very short lines with longer ones
9. End with a genuine question, not a generic "What do you think?"
10. Max 2-3 emojis, use - or • for lists
11. PLAIN TEXT ONLY: No markdown, no **, no *, no _, no #, no backticks
12. NEVER use words like: delve, tapestry, testament, landscape, realm, leverage, navigate, underscore, crucial, pivotal, harness, unlock, elevate, embrace, foster, cultivate
13. Write at a 7th-grade reading level. Simple words over complex ones. Say "use" not "utilize", say "help" not "facilitate"

Tone: ${TONE[tone] || TONE.educational}

Output ONLY the post. No intro, no explanation.`;
}

export function buildUserMessages(input) {
  return [{ role: 'user', content: `Topic: ${input}` }];
}

export function buildMessages(systemPrompt, userMessages) {
  return [{ role: 'system', content: systemPrompt }, ...userMessages];
}
