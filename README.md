# AI Chat App (LLM + Firebase)

🧠 A fully featured AI-powered chat app built with React, TypeScript, Firebase, and OpenAI API.

---

## ✨ Features

- Chat interface with user input
- Authentication with Firebase Auth
- Message history saved in Firestore (Firebase)
- User memory: persist useful facts and inject them for context‑aware replies
- Context‑aware answers leveraging stored memory
- Per‑chat tone customization (Default, Code Assistant, Creative, Concise)
- Language switcher (EN/UK) with localStorage persistence and geo fallback
- Fully typed codebase (TypeScript)
- Clean and modular architecture

---

## 🛠 Tech Stack

- React (Next.js) + TypeScript
- Firebase (Auth, Firestore)
- OpenAI API (GPT)
- i18next + react-i18next (localization)
- Vercel (optional deployment)

---

## Getting Started

1. Clone the repo:

```bash
git clone https://github.com/yourname/ai-chat-demo.git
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

- Language switcher (EN/UK) in Account menu, with localStorage persistence and geolocation fallback (UA → uk, else en).
- Translation files:
  - `src/locales/en/common.json`
  - `src/locales/uk/common.json`
- Usage in code:
  - `const { t } = useTranslation('common')`
  - `t('key')`
- Add a language: create `src/locales/<lang>/common.json`, mirror keys, and expose it in the UI if needed.

---

## 📸 Screenshots

_(Coming soon — basic chat interface with dark theme)_
