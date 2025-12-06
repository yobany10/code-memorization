# Code Memorization

A flashcard app for memorizing coding topics. Built with React (CRA), Tailwind, Firebase, and SM-2 scheduling.

## Features
- Flash cards with front/back (question + explanation/code/image)
- Right/Wrong buttons
- Markdown + syntax highlighting
- SM-2 or Leitner scheduling
- Categories & tags
- Dashboard (due today, streak, accuracy) + mastery chart
- Code snippet mode with fill-in blanks
- Public deck sharing and upvotes
- Dark/light mode

## Setup
1. Create a Firebase project and enable Authentication (Google) and Firestore.
2. Add a `.env` file in project root:
```
REACT_APP_FIREBASE_API_KEY=your_key
REACT_APP_FIREBASE_AUTH_DOMAIN=your_domain
REACT_APP_FIREBASE_PROJECT_ID=your_project_id
REACT_APP_FIREBASE_STORAGE_BUCKET=your_bucket
REACT_APP_FIREBASE_MESSAGING_SENDER_ID=your_sender
REACT_APP_FIREBASE_APP_ID=your_app_id
```
3. Install dependencies and start:
```
npm install
npm run start
```

## Data model (Firestore)
- `decks/{deckId}`: { name, category, tags[], public, votes, createdAt }
- `decks/{deckId}/cards/{cardId}`: { question, answerMd, type, code, blanks[], imageUrl, tags[] }
- `userProgress/{userId_cardId}`: { userId, cardId, easeFactor, interval, repetitions, dueAt, updatedAt }
- `votes/{userId_deckId}`: { userId, deckId, createdAt }

## Notes
- Some pages use placeholder data; wire to Firestore via `src/services/firestore.js`.
- Tailwind dark mode uses the `html` element `dark` class from `ThemeContext`.
