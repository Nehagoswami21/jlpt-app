import { JLPT_DATA } from '../data/jlptData';

const API_BASE = import.meta.env?.VITE_API_URL || '';
const SESSIONS_KEY = 'jlpt_quiz_sessions';
const MASTERED_KEY = 'jlpt_mastered_words';

const readJson = (key, fallback) => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
};

const writeJson = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors
  }
};

const shuffle = (arr) => {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
};

const getResultMessage = (accuracy) => {
  if (accuracy >= 90) return '素晴らしい！(Subarashii!) Excellent mastery!';
  if (accuracy >= 80) return 'とても良い！(Totemo ii!) Strong recall!';
  if (accuracy >= 70) return '良い！(Ii!) Passed JLPT target score!';
  if (accuracy >= 60) return '頑張って！(Ganbatte!) Keep practicing!';
  return 'もう一度！(Mou ichido!) Review flashcards and try again!';
};

const buildOptions = (correctAnswer, pool, field) => {
  const distractors = shuffle(pool.filter((w) => w[field] !== correctAnswer))
    .slice(0, 3)
    .map((w) => w[field]);
  return shuffle([correctAnswer, ...distractors]);
};

export const jlptApi = {
  async getVocabulary(level = 'N5') {
    const upper = level.toUpperCase();
    if (API_BASE) {
      try {
        const res = await fetch(`${API_BASE}/api/vocabulary/${upper}`);
        if (res.ok) return await res.json();
      } catch {
        // Use local dataset seamlessly
      }
    }
    if (upper === 'ALL') {
      const allWords = Object.entries(JLPT_DATA).flatMap(([lvl, words]) =>
        words.map((w) => ({ ...w, level: lvl }))
      );
      return { level: 'ALL', count: allWords.length, words: allWords };
    }
    const words = (JLPT_DATA[upper] || JLPT_DATA.N5).map((w) => ({ ...w, level: upper }));
    return { level: upper, count: words.length, words };
  },

  async searchVocabulary(query) {
    const q = (query || '').trim().toLowerCase();
    if (!q) return { query: '', count: 0, results: [] };
    if (API_BASE) {
      try {
        const res = await fetch(`${API_BASE}/api/search?q=${encodeURIComponent(q)}`);
        if (res.ok) return await res.json();
      } catch {
        // Fall through
      }
    }
    const results = [];
    for (const [lvl, words] of Object.entries(JLPT_DATA)) {
      for (const word of words) {
        if (
          word.word.toLowerCase().includes(q) ||
          word.reading.toLowerCase().includes(q) ||
          word.meaning.toLowerCase().includes(q)
        ) {
          results.push({ ...word, level: lvl });
        }
      }
    }
    return { query: q, count: results.length, results };
  },

  async startQuiz({ level = 'N5', mode = 'mixed', count = 10 }) {
    const upper = level.toUpperCase();
    if (API_BASE) {
      try {
        const res = await fetch(`${API_BASE}/api/quiz/start`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ level: upper, mode, count }),
        });
        if (res.ok) return await res.json();
      } catch {
        // Local generator below
      }
    }

    const pool = JLPT_DATA[upper] || JLPT_DATA.N5;
    const selected = shuffle(pool).slice(0, Math.min(count, pool.length));
    const questions = selected.map((item, idx) => {
      const qMode =
        mode === 'mixed' ? (idx % 2 === 0 ? 'jp_to_en' : 'en_to_jp') : mode;
      if (qMode === 'jp_to_en') {
        return {
          id: idx,
          question: item.word,
          reading: item.reading,
          answer: item.meaning,
          mode: 'jp_to_en',
          options: buildOptions(item.meaning, pool, 'meaning'),
        };
      }
      return {
        id: idx,
        question: item.meaning,
        reading: item.reading,
        answer: item.word,
        mode: 'en_to_jp',
        options: buildOptions(item.word, pool, 'word'),
      };
    });

    return {
      quiz_id: `quiz_${Date.now()}`,
      level: upper,
      mode,
      questions,
      total: questions.length,
    };
  },

  async submitQuiz({ quiz_id, level = 'N5', answers = [] }) {
    const total = answers.length;
    const correct = answers.filter((a) => a.user_answer === a.correct_answer).length;
    const accuracy = total > 0 ? Number(((correct / total) * 100).toFixed(1)) : 0;

    if (API_BASE) {
      try {
        const res = await fetch(`${API_BASE}/api/quiz/submit`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ quiz_id, level, answers }),
        });
        if (res.ok) return await res.json();
      } catch {
        // Fall through to localStorage persistence
      }
    }

    const sessions = readJson(SESSIONS_KEY, []);
    sessions.unshift({
      quiz_id,
      level: level.toUpperCase(),
      score: correct,
      total_questions: total,
      accuracy,
      created_at: new Date().toISOString(),
    });
    writeJson(SESSIONS_KEY, sessions.slice(0, 50));

    return {
      quiz_id,
      score: correct,
      total,
      accuracy,
      passed: accuracy >= 70,
      message: getResultMessage(accuracy),
    };
  },

  async getStats() {
    const mastered = this.getMasteredWords();
    if (API_BASE) {
      try {
        const res = await fetch(`${API_BASE}/api/stats`);
        if (res.ok) {
          const data = await res.json();
          return { ...data, mastered_count: mastered.length };
        }
      } catch {
        // Fall through
      }
    }

    const sessions = readJson(SESSIONS_KEY, []);
    const byLevel = {};
    for (const s of sessions) {
      if (!byLevel[s.level]) {
        byLevel[s.level] = { sum: 0, count: 0, last_practiced: s.created_at };
      }
      byLevel[s.level].sum += s.accuracy;
      byLevel[s.level].count += 1;
      if (new Date(s.created_at) > new Date(byLevel[s.level].last_practiced)) {
        byLevel[s.level].last_practiced = s.created_at;
      }
    }

    const level_stats = Object.entries(byLevel).map(([level, v]) => ({
      level,
      average_accuracy: Number((v.sum / v.count).toFixed(1)),
      quiz_count: v.count,
      last_practiced: v.last_practiced,
    }));

    const overall_accuracy = sessions.length
      ? Number((sessions.reduce((acc, s) => acc + s.accuracy, 0) / sessions.length).toFixed(1))
      : 0;

    const vocabulary_counts = Object.fromEntries(
      Object.entries(JLPT_DATA).map(([lvl, words]) => [lvl, words.length])
    );

    return {
      total_quizzes: sessions.length,
      overall_accuracy,
      level_stats,
      vocabulary_counts,
      mastered_count: mastered.length,
    };
  },

  getMasteredWords() {
    return readJson(MASTERED_KEY, []);
  },

  toggleMasteredWord(wordText) {
    const list = readJson(MASTERED_KEY, []);
    const exists = list.includes(wordText);
    const updated = exists ? list.filter((w) => w !== wordText) : [...list, wordText];
    writeJson(MASTERED_KEY, updated);
    return updated;
  },

  clearProgress() {
    localStorage.removeItem(SESSIONS_KEY);
    localStorage.removeItem(MASTERED_KEY);
  },
};
