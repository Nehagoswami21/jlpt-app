import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Play, BookOpen, TrendingUp, Award, Zap, Target, Volume2, RefreshCw, Sparkles } from 'lucide-react';
import { jlptApi } from '../services/jlptApi';
import { JLPT_LEVEL_META } from '../data/jlptData';

const Home = ({ user }) => {
  const [stats, setStats] = useState(null);
  const [levelWords, setLevelWords] = useState([]);
  const [dailyWord, setDailyWord] = useState(null);

  const pickRandomWord = useCallback((words, current) => {
    if (!words.length) return null;
    if (words.length === 1) return words[0];
    const pool = current ? words.filter((w) => w.word !== current.word) : words;
    return pool[Math.floor(Math.random() * pool.length)];
  }, []);

  useEffect(() => {
    let active = true;
    const loadHomeData = async () => {
      const [statsData, vocabData] = await Promise.all([
        jlptApi.getStats(),
        jlptApi.getVocabulary(user.level || 'N5'),
      ]);
      if (!active) return;
      setStats(statsData);
      const words = vocabData.words || [];
      setLevelWords(words);
      setDailyWord(pickRandomWord(words, null));
    };
    loadHomeData();
    return () => {
      active = false;
    };
  }, [user.level, pickRandomWord]);

  const speakWord = (text) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'ja-JP';
      utterance.rate = 0.85;
      window.speechSynthesis.speak(utterance);
    }
  };

  return (
    <div className="space-y-8">
      {/* Hero Section */}
      <section className="spatial-glass rounded-3xl px-6 py-10 sm:py-12 text-center space-y-5">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-rose-400/35 bg-rose-500/10 px-3.5 py-1 text-xs font-semibold text-rose-300">
          <Sparkles size={14} />
          Interactive JLPT N5–N1 Study &amp; 3D Flashcards
        </span>

        <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white">
          Master Japanese with{' '}
          <span className="bg-gradient-to-r from-rose-400 via-orange-400 to-amber-300 bg-clip-text text-transparent">
            JLPT Master
          </span>
        </h1>

        <p className="text-sm sm:text-base text-slate-300 max-w-2xl mx-auto">
          Practice curated N5 through N1 vocabulary with native audio pronunciation, interactive 3D flip flashcards, adaptive quizzes, and live progress analytics.
        </p>

        <div className="flex flex-wrap gap-3 justify-center pt-1">
          <Link
            to={`/quiz?level=${user.level}`}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-rose-500 via-orange-500 to-amber-500 px-6 py-3 text-sm font-semibold text-white border border-white/25 shadow-[0_6px_24px_-4px_rgba(244,63,94,0.65)] transition hover:brightness-110"
          >
            <Play size={17} />
            Start {user.level} Quiz
          </Link>
          <Link
            to="/vocabulary?mode=flashcards"
            className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/[0.06] px-6 py-3 text-sm font-semibold text-white hover:border-sky-400/50 hover:bg-sky-500/15 transition"
          >
            <BookOpen size={17} />
            Study 3D Flashcards
          </Link>
        </div>
      </section>

      {/* Word of the Day & Quick Stats */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {dailyWord && (
          <div className="lg:col-span-5 spatial-glass rounded-2xl p-6 flex flex-col justify-between">
            <div className="flex items-center justify-between gap-2 mb-3">
              <span className="text-xs font-bold uppercase tracking-wider text-sky-300">
                Word of the Day • {user.level}
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => speakWord(dailyWord.word)}
                  title="Pronounce in Japanese"
                  className="flex h-8 w-8 items-center justify-center rounded-xl border border-white/15 bg-white/[0.06] text-sky-300 hover:border-sky-400/50 hover:text-white transition"
                >
                  <Volume2 size={15} />
                </button>
                <button
                  type="button"
                  onClick={() => setDailyWord((prev) => pickRandomWord(levelWords, prev))}
                  title="Shuffle Word"
                  className="flex h-8 w-8 items-center justify-center rounded-xl border border-white/15 bg-white/[0.06] text-slate-300 hover:border-white/30 hover:text-white transition"
                >
                  <RefreshCw size={14} />
                </button>
              </div>
            </div>

            <div className="py-2 text-center space-y-1.5">
              <div className="japanese-text text-4xl sm:text-5xl font-bold text-white">
                {dailyWord.word}
              </div>
              <div className="text-base font-medium text-sky-300">{dailyWord.reading}</div>
              <div className="text-lg font-bold text-amber-300">{dailyWord.meaning}</div>
              <span className="inline-block rounded-full border border-white/15 bg-white/[0.05] px-2.5 py-0.5 text-[11px] capitalize text-slate-300">
                {dailyWord.pos}
              </span>
            </div>

            {dailyWord.example && (
              <div className="mt-4 rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2.5 text-center">
                <p className="japanese-text text-xs text-slate-200">{dailyWord.example}</p>
              </div>
            )}
          </div>
        )}

        {stats && (
          <div className={`${dailyWord ? 'lg:col-span-7' : 'lg:col-span-12'} grid grid-cols-2 gap-4`}>
            <div className="spatial-glass rounded-2xl p-5 flex flex-col justify-between">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-sky-400/35 bg-sky-500/15 text-sky-300">
                <Target size={20} />
              </div>
              <div className="mt-4">
                <p className="text-2xl sm:text-3xl font-extrabold text-white">{stats.total_quizzes}</p>
                <p className="text-xs text-slate-400 mt-0.5">Quizzes Completed</p>
              </div>
            </div>

            <div className="spatial-glass rounded-2xl p-5 flex flex-col justify-between">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-emerald-400/35 bg-emerald-500/15 text-emerald-300">
                <TrendingUp size={20} />
              </div>
              <div className="mt-4">
                <p className="text-2xl sm:text-3xl font-extrabold text-emerald-300">{stats.overall_accuracy}%</p>
                <p className="text-xs text-slate-400 mt-0.5">Overall Accuracy</p>
              </div>
            </div>

            <div className="spatial-glass rounded-2xl p-5 flex flex-col justify-between">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-amber-400/35 bg-amber-500/15 text-amber-300">
                <Award size={20} />
              </div>
              <div className="mt-4">
                <p className="text-2xl sm:text-3xl font-extrabold text-amber-300">{stats.mastered_count || 0}</p>
                <p className="text-xs text-slate-400 mt-0.5">Mastered Flashcards</p>
              </div>
            </div>

            <div className="spatial-glass rounded-2xl p-5 flex flex-col justify-between">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-rose-400/35 bg-rose-500/15 text-rose-300">
                <Zap size={20} />
              </div>
              <div className="mt-4">
                <p className="text-2xl sm:text-3xl font-extrabold text-rose-300">{user.level}</p>
                <p className="text-xs text-slate-400 mt-0.5">Active JLPT Target</p>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* JLPT Levels Grid (All 5 Working) */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-white">Choose Your JLPT Level</h2>
            <p className="text-xs text-slate-400 mt-0.5">All levels N5 through N1 are unlocked for quizzes and flashcards</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {JLPT_LEVEL_META.map((lvl) => {
            const count = stats?.vocabulary_counts?.[lvl.name] || 0;
            return (
              <div
                key={lvl.name}
                className="spatial-glass rounded-2xl p-5 flex flex-col items-center text-center transition hover:border-white/25"
              >
                <div
                  className={`flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br ${lvl.color} text-lg font-extrabold text-white shadow-lg mb-3`}
                >
                  {lvl.name}
                </div>
                <h3 className="text-sm font-bold text-white">{lvl.label}</h3>
                <p className="text-xs text-slate-400 mt-0.5 mb-4">
                  {count} deck cards • ~{lvl.estimate.toLocaleString()} exam words
                </p>
                <div className="flex gap-2 w-full mt-auto">
                  <Link
                    to={`/quiz?level=${lvl.name}`}
                    className="flex-1 rounded-xl bg-white/[0.08] border border-white/15 py-1.5 text-xs font-semibold text-white hover:bg-rose-500/20 hover:border-rose-400/40 transition"
                  >
                    Quiz
                  </Link>
                  <Link
                    to={`/vocabulary?level=${lvl.name}`}
                    className="flex-1 rounded-xl bg-white/[0.04] border border-white/10 py-1.5 text-xs font-semibold text-slate-300 hover:bg-sky-500/15 hover:text-white transition"
                  >
                    Deck
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};

export default Home;
