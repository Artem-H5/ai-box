# AI Chat App (LLM + Firebase)

🧠 AI-powered chat application built with React (Next.js), TypeScript, Firebase, and OpenAI API.
Features persistent memory, tone customization, and multi-language support.

[![CI](https://github.com/Artem-H5/ai-box/actions/workflows/nextjs-ci.yml/badge.svg)](https://github.com/Artem-H5/ai-box/actions)

---

## ✨ Features

- Chat interface with user input
- Authentication with Firebase Auth
- Message history saved in Firestore
- User memory for context-aware replies
- Persistent user memory across sessions (remembers user data and preferences)
- Per-chat tone customization: Default, Code Assistant, Creative, Concise
- Language switcher (EN/UK) with localStorage persistence and geo fallback
- Fully typed codebase (TypeScript)
- Clean and modular architecture

---

## 🛠 Tech Stack

- React (Next.js) + TypeScript
- Firebase (Auth, Firestore)
- OpenAI API (GPT)
- Material UI (core styling and components)
- i18next + react-i18next (localization)
- Vercel (optional deployment)

---

## ✅ Testing & CI

- Unit tests written with **Jest**
- Automated test suite runs on every push via **GitHub Actions**
- Ensures stable builds and guards against regression

[![CI](https://github.com/Artem-H5/ai-box/actions/workflows/nextjs-ci.yml/badge.svg)](https://github.com/Artem-H5/ai-box/actions)

---

## Getting Started

1. Clone the repo:

```bash
git clone https://github.com/Artem-H5/ai-box.git
```

2. Install dependencies:

```bash
npm install
```

3. Create a `.env.local` file in the root folder with the following variables:

```env
OPENAI_API_KEY=your_openai_key
NEXT_PUBLIC_FIREBASE_API_KEY=***
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=***
NEXT_PUBLIC_FIREBASE_PROJECT_ID=***
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=***
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=***
NEXT_PUBLIC_FIREBASE_APP_ID=***
```

> (Use your own Firebase project credentials — see [Firebase Console](https://console.firebase.google.com/))

4. Run the development server locally:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser.

---

## 🌐 Localization (i18n)

- EN / UK switcher in the Account menu
- Persists language via localStorage
- Geo fallback (UA → uk, else en)
  Add a language:

```bash
src/locales/<lang>/common.json
```

---

## ⚠️ Known Limitations

- No mobile layout yet
- No image upload or tool-specific responses (e.g. DALL-E, Code Interpreter)
- No error UI for failed API responses
- Basic and minimal UI/UX (work in progress)

These features are planned for future iterations. Active development is ongoing.

---

## 📸 Screenshots

_(Coming soon — basic chat interface with dark theme)_

---

## ✅ Why this project

Built as a personal exploration of LLM integration, stateful chat design, and user experience with persistent AI memory.
