# AI Chatbot — Angular 17+ Standalone

A sleek, dark-themed chatbot frontend built with Angular 17 standalone components.

## Features
- ✅ **Markdown rendering** — bold, italic, code blocks, lists, blockquotes
- ✅ **File / image upload** — preview images inline, file chips for docs
- ✅ **LocalStorage persistence** — chat history survives page refresh
- ✅ **Typing indicator** — animated dots while bot "thinks"
- ✅ **Sidebar** — view stats & clear history
- ✅ **Quick suggestions** — shown on first load
- ✅ **Mock replies** — no backend needed, ready to wire up

## Project structure

```
src/
├── app/
│   ├── chat/
│   │   ├── chat.component.ts       # Main component logic
│   │   ├── chat.component.html     # Template
│   │   └── chat.component.scss     # Dark theme styles
│   ├── pipes/
│   │   └── markdown.pipe.ts        # Markdown → safe HTML
│   ├── services/
│   │   └── chat.service.ts         # Messages, localStorage, mock replies
│   └── app.component.ts            # Root component
├── main.ts
├── index.html
└── styles.scss
```

## Getting started

```bash
npm install
npm start         # http://localhost:4200
```

## Connecting a real API

In `chat.service.ts`, replace the `simulateReply()` method with an HTTP call:

```typescript
import { HttpClient } from '@angular/common/http';

// In sendMessage():
this.http.post<{ reply: string }>('/api/chat', { message: text })
  .subscribe(res => {
    // add res.reply as bot message
  });
```

For Anthropic Claude API, call your own backend proxy (never expose API keys in frontend).

## Design tokens

All design tokens are CSS variables in `chat.component.scss` — easy to retheme:

```scss
--c-accent: #6c63ff;    // Purple accent
--c-teal: #00d9b4;      // Teal highlight
--c-bg: #0d0f14;        // Page background
--c-surface: #161922;   // Header/sidebar
```
