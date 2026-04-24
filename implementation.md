# LinkedIn Post Generator — Implementation Plan

## Goal

Build a stunning, single-page web application that converts raw ideas into polished, engaging LinkedIn posts using AI. The app should feel premium, be easy to use, and produce high-quality output following LinkedIn best practices.

---

## User Review Required

> [!IMPORTANT]
> **AI API Choice**: This plan uses the **OpenRouter API** with the **GPT-4o Mini** model (`openai/gpt-4o-mini`) for post generation. The user needs to provide their own OpenRouter API key.

> [!IMPORTANT]
> **API Key Handling**: The OpenRouter API key will be stored in the browser's `localStorage` — no backend server needed. This keeps the app simple and fully client-side.

> [!WARNING]
> **No Backend**: This is a purely frontend application. The API calls go directly from the browser to OpenRouter. This means the API key is visible in network requests. For a production app with multiple users, a backend proxy would be needed. For personal use, this is fine.

---

## Technology Stack

| Layer | Technology | Reason |
|-------|-----------|--------|
| Build Tool | **Vite** (vanilla JS) | Fast dev server, hot reload, minimal config |
| Styling | **Vanilla CSS** | Full control over premium design, no framework overhead |
| AI Provider | **OpenRouter API** (GPT-4o Mini) | Unified API gateway, access to `openai/gpt-4o-mini` model, affordable pricing |
| Fonts | **Google Fonts (Inter)** | Clean, modern, professional typography |
| Icons | **Lucide Icons (CDN)** | Lightweight, beautiful SVG icons |
| Storage | **localStorage** | Persist API key, post history, and preferences |

---

## Proposed Changes

### 1. Project Scaffolding

#### [NEW] Project initialization via Vite
- Initialize with `npx -y create-vite@latest ./ --template vanilla`
- Clean up default boilerplate files

#### [NEW] [index.html](file:///Users/prem/linkdin-post-generator/index.html)
- Semantic HTML5 structure
- Google Fonts import (Inter)
- Lucide Icons CDN
- Meta tags for SEO
- Single `<div id="app">` mount point

---

### 2. Design System & Styling

#### [NEW] [src/style.css](file:///Users/prem/linkdin-post-generator/src/style.css)

**Color Palette (Dark Theme)**:
```
--bg-primary: #0a0a0f          (deep dark background)
--bg-secondary: #12121a        (card backgrounds)
--bg-glass: rgba(255,255,255,0.03)  (glassmorphism panels)
--accent-primary: #0077B5      (LinkedIn blue)
--accent-gradient: linear-gradient(135deg, #0077B5, #00a0dc)
--text-primary: #e8e8ed
--text-secondary: #8b8b9e
--border: rgba(255,255,255,0.08)
--success: #10b981
--error: #ef4444
```

**Design Features**:
- Dark glassmorphism theme with subtle blur effects
- Smooth gradient accents inspired by LinkedIn's blue
- Micro-animations on hover, focus, and transitions
- Responsive layout (mobile-first, works on all screen sizes)
- Custom scrollbar styling
- Animated loading states (skeleton / shimmer / typing effect)

---

### 3. Core Application Logic

#### [NEW] [src/main.js](file:///Users/prem/linkdin-post-generator/src/main.js)
- App initialization and DOM rendering
- Event listeners and state management
- Component orchestration

#### [NEW] [src/api.js](file:///Users/prem/linkdin-post-generator/src/api.js)
- OpenRouter API integration (endpoint: `https://openrouter.ai/api/v1/chat/completions`)
- Request/response handling
- Error handling with user-friendly messages
- Rate limiting awareness
- Model: `openai/gpt-4o-mini`

#### [NEW] [src/prompt.js](file:///Users/prem/linkdin-post-generator/src/prompt.js)
- LinkedIn post generation system prompt (the detailed prompt from user's requirements)
- Dynamic prompt construction based on selected tone
- Prompt template with `{{USER_INPUT}}` replacement

#### [NEW] [src/storage.js](file:///Users/prem/linkdin-post-generator/src/storage.js)
- localStorage wrapper for API key persistence
- Post history management (save/load/delete)
- User preferences (tone, theme)

#### [NEW] [src/utils.js](file:///Users/prem/linkdin-post-generator/src/utils.js)
- Copy to clipboard functionality
- Word/character count
- Text formatting helpers
- Toast notification system

---

### 4. UI Components (all rendered via JS)

#### App Layout
```
┌─────────────────────────────────────────────────────┐
│  🔗 LinkedIn Post Generator          [⚙️ Settings]  │
├─────────────────────────────────────────────────────┤
│                                                     │
│  ┌─────────────────────────────────────────────┐    │
│  │  📝 Input Section                           │    │
│  │  ┌─────────────────────────────────────┐    │    │
│  │  │  Textarea: "Enter your idea..."     │    │    │
│  │  └─────────────────────────────────────┘    │    │
│  │                                             │    │
│  │  Tone: [Educational] [Story] [Growth] [Tech]│    │
│  │                                             │    │
│  │  [✨ Generate Post]          Word count: 42 │    │
│  └─────────────────────────────────────────────┘    │
│                                                     │
│  ┌─────────────────────────────────────────────┐    │
│  │  📄 Output Section                          │    │
│  │  ┌─────────────────────────────────────┐    │    │
│  │  │  Generated LinkedIn post appears    │    │    │
│  │  │  here with proper formatting...     │    │    │
│  │  └─────────────────────────────────────┘    │    │
│  │                                             │    │
│  │  [📋 Copy] [🔄 Regenerate] [💾 Save]       │    │
│  │  Character count: 1,247 / 3,000             │    │
│  └─────────────────────────────────────────────┘    │
│                                                     │
│  ┌─────────────────────────────────────────────┐    │
│  │  📚 Post History (collapsible)              │    │
│  │  • "5 things I learned about..." — 2 min ago│    │
│  │  • "Why remote work is..." — 1 hour ago     │    │
│  └─────────────────────────────────────────────┘    │
│                                                     │
└─────────────────────────────────────────────────────┘
```

#### Component Breakdown

| Component | Description |
|-----------|------------|
| **Header** | App title with LinkedIn-style branding, settings gear icon |
| **Input Panel** | Glassmorphism card with textarea, tone selector pills, generate button |
| **Tone Selector** | Pill-style toggle buttons: Educational, Storytelling, Personal Growth, Tech/Professional |
| **Output Panel** | Generated post display with copy/regenerate/save actions |
| **Post History** | Collapsible section showing previously generated posts |
| **Settings Modal** | API key input, clear history, about section |
| **Toast Notifications** | Slide-in notifications for copy success, errors, etc. |
| **Loading Animation** | Typing/shimmer effect while AI generates the post |

---

### 5. Key Features

| Feature | Details |
|---------|---------|
| **AI Generation** | Send user input + system prompt to OpenRouter API (GPT-4o Mini), receive response |
| **Tone Selection** | 4 tone options that modify the system prompt dynamically |
| **Copy to Clipboard** | One-click copy with visual feedback |
| **Character Counter** | Real-time count with LinkedIn's 3,000 char limit indicator |
| **Word Counter** | Shows word count for both input and output |
| **Post History** | Auto-save generated posts to localStorage (last 20) |
| **Regenerate** | Re-generate from the same input for variation |
| **Responsive Design** | Works on mobile, tablet, and desktop |
| **Keyboard Shortcuts** | Ctrl+Enter to generate, Ctrl+C on output to copy |
| **Error Handling** | Graceful handling of API errors, rate limits, network issues |

---

### 6. Prompt Engineering Strategy

The system prompt will be the exact specification provided by the user, structured as:

```
Role: "You are a world-class LinkedIn content creator..."
Instructions: All 12 rules (hook, style, structure, etc.)
Dynamic tone injection based on user's tone selection
User input replacement via {{USER_INPUT}}
```

The prompt will be stored in `src/prompt.js` and dynamically assembled based on the selected tone option.

---

## Open Questions


> [!NOTE]
> 2. **Additional Features**: Would you like any of these extras?
>    - Dark/Light theme toggle
>    - Export post as image (for sharing)
>    - Multiple post variations generated at once
>    - LinkedIn preview mockup (how it'll look on LinkedIn feed)

---

## Verification Plan

### Automated Testing
- Run `npm run dev` and verify the app loads without console errors
- Test API integration with a sample input
- Verify responsive layout at 375px, 768px, and 1440px widths

### Manual Verification
- Generate 3+ posts with different inputs and tones to verify quality and variation
- Test copy-to-clipboard functionality
- Test post history save/load/delete
- Test API key persistence across page refreshes
- Test error states (no API key, invalid key, network error, empty input)
- Visual inspection of UI polish, animations, and responsiveness

---

## Development Phases

### Phase 1: Foundation (Project setup + Design system)
- Scaffold Vite project
- Create HTML structure
- Build complete CSS design system
- Implement responsive layout

### Phase 2: Core Logic (API + Prompt)
- Implement OpenRouter API integration (GPT-4o Mini)
- Build prompt engineering module
- Wire up input → API → output flow
- Add loading states and error handling

### Phase 3: Features (Polish + UX)
- Copy to clipboard with toast notification
- Character/word counters
- Tone selector functionality
- Post history (save/load/delete)
- Settings modal for API key

### Phase 4: Polish (Animations + Final touches)
- Micro-animations and transitions
- Keyboard shortcuts
- Edge case handling
- Cross-browser testing
- Final visual polish
