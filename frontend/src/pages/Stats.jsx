import { useState, useEffect } from 'react';
import { TrendingUp, Target, Award, BookOpen, Trash2 } from 'lucide-react';
import { jlptApi } from '../services/jlptApi';
import { JLPT_LEVEL_META } from '../data/jlptData';

const LEVEL_COLORS = Object.fromEntries(JLPT_LEVEL_META.map((l) => [l.name, l.color]));

const Stats = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadStats = async () => {
    setLoading(true);
    const data = await jlptApi.getStats();
    setStats(data);
    setLoading(false);
  };

  useEffect(() => {
    let active = true;
    jlptApi.getStats().then((data) => {
      if (!active) return;
      setStats(data);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="spatial-glass rounded-2xl p-12 text-center text-sm text-slate-300">
        Loading progress analytics...
      </div>
    );
  }

  const totalVocab = Object.values(stats?.vocabulary_counts || {}).reduce((a, b) => a + b, 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white">Your Progress</h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Quiz accuracy, mastered flashcards, and JLPT level readiness
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            jlptApi.clearProgress();
            loadStats();
          }}
          className="inline-flex items-center gap-1.5 rounded-xl border border-rose-400/30 bg-rose-500/10 px-3.5 py-2 text-xs font-semibold text-rose-200 hover:bg-rose-500/20 transition"
        >
          <Trash2 size={14} /> Reset Progress
        </button>
      </div>

      {/* 4 Overview Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="spatial-glass rounded-2xl p-5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-sky-400/35 bg-sky-500/15 text-sky-300 mb-3">
            <Target size={20} />
          </div>
          <p className="text-2xl sm:text-3xl font-extrabold text-white">{stats.total_quizzes}</p>
          <p className="text-xs text-slate-400 mt-0.5">Total Quizzes</p>
        </div>

        <div className="spatial-glass rounded-2xl p-5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-emerald-400/35 bg-emerald-500/15 text-emerald-300 mb-3">
            <TrendingUp size={20} />
          </div>
          <p className="text-2xl sm:text-3xl font-extrabold text-emerald-300">{stats.overall_accuracy}%</p>
          <p className="text-xs text-slate-400 mt-0.5">Overall Accuracy</p>
        </div>

        <div className="spatial-glass rounded-2xl p-5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-amber-400/35 bg-amber-500/15 text-amber-300 mb-3">
            <Award size={20} />
          </div>
          <p className="text-2xl sm:text-3xl font-extrabold text-amber-300">{stats.mastered_count || 0}</p>
          <p className="text-xs text-slate-400 mt-0.5">Mastered Words</p>
        </div>

        <div className="spatial-glass rounded-2xl p-5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-rose-400/35 bg-rose-500/15 text-rose-300 mb-3">
            <BookOpen size={20} />
          </div>
          <p className="text-2xl sm:text-3xl font-extrabold text-rose-300">{totalVocab}</p>
          <p className="text-xs text-slate-400 mt-0.5">Curated Deck Size</p>
        </div>
      </div>

      {/* Progress by Level */}
      <div className="spatial-glass rounded-2xl p-6 space-y-4">
        <h2 className="text-lg font-bold text-white">Accuracy by JLPT Level</h2>
        <div className="space-y-3">
          {['N5', 'N4', 'N3', 'N2', 'N1'].map((lvl) => {
            const levelStat = stats.level_stats?.find((s) => s.level === lvl);
            const accuracy = levelStat?.average_accuracy || 0;
            const quizCount = levelStat?.quiz_count || 0;
            const vocabCount = stats.vocabulary_counts?.[lvl] || 0;

            return (
              <div key={lvl} className="spatial-glass-soft rounded-xl p-4 space-y-2.5">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span
                      className={`flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br ${LEVEL_COLORS[lvl]} text-xs font-extrabold text-white`}
                    >
                      {lvl}
                    </span>
                    <div>
                      <p className="text-sm font-bold text-white">JLPT {lvl}</p>
                      <p className="text-xs text-slate-400">{vocabCount} words in deck</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold text-sky-300">{accuracy}%</p>
                    <p className="text-[11px] text-slate-400">
                      {quizCount} quiz{quizCount !== 1 ? 'zes' : ''}
                    </p>
                  </div>
                </div>

                <div className="h-2 w-full rounded-full bg-white/10 overflow-hidden">
                  <div
                    className={`h-full rounded-full bg-gradient-to-r ${LEVEL_COLORS[lvl]} transition-all duration-500`}
                    style={{ width: `${Math.min(accuracy, 100)}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Achievements */}
      <div className="spatial-glass rounded-2xl p-6 space-y-4">
        <h2 className="text-lg font-bold text-white">Achievements</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            {
              title: 'First Steps',
              desc: 'Complete your first quiz',
              unlocked: stats.total_quizzes > 0,
              icon: '🎯',
            },
            {
              title: 'High Achiever',
              desc: 'Maintain 80%+ accuracy',
              unlocked: stats.overall_accuracy >= 80,
              icon: '🎖️',
            },
            {
              title: 'Word Collector',
              desc: 'Master 5+ flashcards',
              unlocked: (stats.mastered_count || 0) >= 5,
              icon: '🏆',
            },
          ].map((ach) => (
            <div
              key={ach.title}
              className={`rounded-xl border p-4 flex items-center gap-3 ${
                ach.unlocked
                  ? 'border-emerald-400/45 bg-emerald-500/15'
                  : 'border-white/10 bg-white/[0.03] opacity-70'
              }`}
            >
              <span className="text-2xl">{ach.icon}</span>
              <div>
                <p className="text-sm font-bold text-white">{ach.title}</p>
                <p className="text-xs text-slate-400">{ach.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Stats;
