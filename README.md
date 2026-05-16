# Coffee Storage

A personal coffee bean inventory tracker built with vanilla JS and Firebase Firestore.

---

## Features

- **Beans** — Add and manage your coffee bean collection
- **Consumption** — Record daily usage and track remaining stock
- **Review** — Rate beans by acidity, body, and sweetness
- **Analytics** — Monthly usage charts and spending trends

---

## Setup

### 1. Fork or clone this repository

### 2. Create a Firebase project

1. Go to [Firebase Console](https://console.firebase.google.com/) and create a new project
2. Inside the project, open **Firestore Database** → **Create database** → choose **Test mode**
3. Go to **Project Settings** → **Your apps** → click the **Web** icon (`</>`)
4. Register the app and copy the `firebaseConfig` values shown

### 3. Add firebase.js

Copy `firebase.example.js` to a new file named `firebase.js` and fill in your config:

```js
const firebaseConfig = {
  apiKey: "your-api-key",
  authDomain: "your-project.firebaseapp.com",
  projectId: "your-project-id",
  storageBucket: "your-project.firebasestorage.app",
  messagingSenderId: "000000000000",
  appId: "your-app-id"
};
```

> `firebase.js` is listed in `.gitignore` — your credentials will not be committed.

### 4. (Optional) Rename the app

The title is set to `Brian's Coffee Storage` by default.
Find and replace it across all HTML files with your own name.

### 5. Deploy to GitHub Pages

1. Push your fork to GitHub
2. Go to **Settings** → **Pages** → Source: **main** branch, **/ (root)** folder
3. Your app will be live at `https://your-username.github.io/coffee-storage/`

---

## Local Development

No build step needed. Open `index.html` in a browser, or run a local server:

```bash
python -m http.server 8000
```

---

## Tech Stack

- Vanilla HTML / CSS / JavaScript
- [Firebase Firestore](https://firebase.google.com/docs/firestore)
- [Chart.js](https://www.chartjs.org/)
- [Pretendard](https://github.com/orioncactus/pretendard)
