# 🇯🇵 JLPT Study App

A full-stack Japanese language learning app for JLPT exam preparation. Practice vocabulary, take quizzes, and track your progress across N5, N4, and N3 levels.

![React](https://img.shields.io/badge/React-18-blue?logo=react) ![Python](https://img.shields.io/badge/Python-Flask-green?logo=python) ![SQLite](https://img.shields.io/badge/Database-SQLite-lightblue?logo=sqlite) ![Tailwind](https://img.shields.io/badge/Tailwind-CSS-38bdf8?logo=tailwindcss)

---

## 🚀 Features

- 📚 **Vocabulary Browser** — Browse Japanese words by JLPT level (N5, N4, N3)
- 🧠 **Quiz Mode** — Multiple choice quizzes (Japanese → English or English → Japanese)
- 📊 **Progress Tracking** — View accuracy stats per level and overall performance
- 🔍 **Search** — Search vocabulary by word, reading, or meaning
- 💾 **SQLite Database** — Stores quiz sessions and progress locally

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, Vite, Tailwind CSS, React Router |
| Backend | Python, Flask, Flask-CORS |
| Database | SQLite |

---

## 📁 Project Structure

```
jlpt-app/
├── backend/
│   └── app.py          # Flask API with JLPT data & quiz logic
├── frontend/
│   ├── src/
│   │   ├── components/ # Navbar
│   │   ├── pages/      # Home, Quiz, Vocabulary, Stats
│   │   └── App.jsx
│   └── package.json
└── start_app.bat       # One-click start script
```

---

## ⚙️ Setup Instructions

### Prerequisites
- Node.js v16+
- Python 3.8+

### 1. Clone the repo
```bash
git clone https://github.com/Nehagoswami21/jlpt-app.git
cd jlpt-app
```

### 2. Backend Setup
```bash
cd backend
pip install flask flask-cors
python app.py
```
Backend runs on → `http://localhost:5000`

### 3. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```
Frontend runs on → `http://localhost:5173`

---

## 📡 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/vocabulary/:level` | Get vocabulary for N5/N4/N3 |
| POST | `/api/quiz/start` | Start a new quiz session |
| POST | `/api/quiz/submit` | Submit answers and get results |
| GET | `/api/stats` | Get overall progress stats |
| GET | `/api/search?q=` | Search vocabulary |
| GET | `/api/word/:word` | Get details for a specific word |

---

## 🎯 JLPT Levels Covered

| Level | Words Available |
|-------|----------------|
| N5 | 25 words (beginner) |
| N4 | 10 words (elementary) |
| N3 | 5 words (intermediate) |

---

## 📄 License

MIT
