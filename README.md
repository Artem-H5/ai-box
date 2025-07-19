# AI Chat App (LLM + Firebase)

🧠 A fully featured AI-powered chat app built with React, TypeScript, Firebase, and OpenAI API.

---

## ✨ Features

- Chat interface with user input and streamed GPT response
- Authentication with Firebase Auth
- Message history saved in Firestore (Firebase)
- Fully typed codebase (TypeScript)
- Clean and modular architecture

---

## 🛠 Tech Stack

- React (Next.js) + TypeScript
- Firebase (Auth, Firestore)
- OpenAI API (GPT)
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

## 📸 Screenshots

_(Coming soon — basic chat interface with dark theme and streaming messages)_
