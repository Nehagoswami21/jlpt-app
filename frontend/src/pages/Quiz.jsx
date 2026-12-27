import { useState, useEffect, useCallback } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { Play, RotateCcw, CheckCircle, XCircle, Clock, Trophy, Volume2, BarChart3 } from 'lucide-react';
import { jlptApi } from '../services/jlptApi';

const Quiz = ({ user }) => {
  const [searchParams] = useSearchParams();
  const defaultLevel = searchParams.get('level') || user.level || 'N5';

  const [settings, setSettings] = useState({
    level: defaultLevel,
    mode: 'mixed',
    count: 10,
    timeLimit: 300,
  });

  const [quiz, setQuiz] = useState(null);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [selectedAnswer, setSelectedAnswer] = useState('');
  const [showResult, setShowResult] = useState(false);
  const [quizResult, setQuizResult] = useState(null);
  const [timeLeft, setTimeLeft] = useState(0);
  const [hasTimeLimit, setHasTimeLimit] = useState(false);
  const [quizStarted, setQuizStarted] = useState(false);

  const submitQuiz = useCallback(
    async (finalAnswers) => {
      if (!quiz) return;
      const result = await jlptApi.submitQuiz({
        quiz_id: quiz.quiz_id,
        level: settings.level,
        answers: finalAnswers,
      });
      setQuizResult(result);
      setShowResult(true);
      setQuizStarted(false);
    },
    [quiz, settings.level]
  );

  useEffect(() => {
    if (!quizStarted || showResult || !hasTimeLimit) return undefined;
    if (timeLeft <= 0) {
      const id = setTimeout(() => {
        submitQuiz(answers);
      }, 0);
      return () => clearTimeout(id);
    }
    const timer = setTimeout(() => setTimeLeft((t) => t - 1), 1000);
    return () => clearTimeout(timer);
  }, [timeLeft, quizStarted, showResult, hasTimeLimit, answers, submitQuiz]);

  const speakWord = (text) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'ja-JP';
      utterance.rate = 0.85;
      window.speechSynthesis.speak(utterance);
    }
  };

  const startQuiz = async () => {
    const data = await jlptApi.startQuiz(settings);
    setQuiz(data);
    setCurrentQuestion(0);
    setAnswers([]);
    setSelectedAnswer('');
    setShowResult(false);
    setQuizResult(null);
    setHasTimeLimit(settings.timeLimit > 0);
    setTimeLeft(settings.timeLimit);
    setQuizStarted(true);
  };

  const handleNextQuestion = () => {
    const q = quiz.questions[currentQuestion];
    const updated = [...answers];
    updated[currentQuestion] = {
      question_id: q.id,
      question: q.question,
      reading: q.reading,
      mode: q.mode,
      user_answer: selectedAnswer,
      correct_answer: q.answer,
      is_correct: selectedAnswer === q.answer,
    };
    setAnswers(updated);
    setSelectedAnswer('');

    if (currentQuestion + 1 < quiz.questions.length) {
      setCurrentQuestion((i) => i + 1);
    } else {
      submitQuiz(updated);
    }
  };

  const resetQuiz = () => {
    setQuiz(null);
    setQuizStarted(false);
    setShowResult(false);
    setCurrentQuestion(0);
    setAnswers([]);
    setSelectedAnswer('');
    setQuizResult(null);
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  if (showResult && quizResult) {
    return (
      <div className="max-w-2xl mx-auto">
        <div className="spatial-glass rounded-3xl p-6 sm:p-8 space-y-6 text-center">
          <div>
            <div
              className={`mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl border ${
                quizResult.passed
                  ? 'border-emerald-400/40 bg-emerald-500/15 text-emerald-300'
                  : 'border-amber-400/40 bg-amber-500/15 text-amber-300'
              }`}
            >
              {quizResult.passed ? <Trophy size={32} /> : <RotateCcw size={32} />}
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white">Quiz Complete!</h2>
            <p className="text-sm text-sky-300 mt-1">{quizResult.message}</p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="spatial-glass-soft rounded-2xl p-4">
              <div className="text-2xl font-extrabold text-white">
                {quizResult.score} / {quizResult.total}
              </div>
              <div className="text-xs text-slate-400 mt-0.5">Correct Answers</div>
            </div>
            <div className="spatial-glass-soft rounded-2xl p-4">
              <div className="text-2xl font-extrabold text-emerald-300">{quizResult.accuracy}%</div>
              <div className="text-xs text-slate-400 mt-0.5">Accuracy</div>
            </div>
          </div>

          <div className="space-y-2.5 text-left">
            <h3 className="text-sm font-bold text-white">Review Answers</h3>
            {answers.map((ans, idx) => (
              <div
                key={idx}
                className={`rounded-xl border p-3.5 flex flex-wrap items-center justify-between gap-2 ${
                  ans.is_correct
                    ? 'border-emerald-400/35 bg-emerald-500/10'
                    : 'border-rose-400/35 bg-rose-500/10'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  {ans.is_correct ? (
                    <CheckCircle className="text-emerald-300 shrink-0" size={18} />
                  ) : (
                    <XCircle className="text-rose-300 shrink-0" size={18} />
                  )}
                  <div>
                    <p className="japanese-text text-sm font-bold text-white">{ans.question}</p>
                    {ans.reading && <p className="text-[11px] text-slate-400">{ans.reading}</p>}
                  </div>
                </div>
                <div className="text-right text-xs">
                  <p className="text-slate-200">
                    Your answer: <span className="font-semibold text-white">{ans.user_answer}</span>
                  </p>
                  {!ans.is_correct && (
                    <p className="text-emerald-300">Correct: {ans.correct_answer}</p>
                  )}
                </div>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={startQuiz}
              className="flex-1 rounded-xl bg-gradient-to-r from-rose-500 to-orange-500 py-2.5 px-4 text-sm font-semibold text-white border border-white/25"
            >
              Try Again
            </button>
            <button
              type="button"
              onClick={resetQuiz}
              className="flex-1 rounded-xl border border-white/15 bg-white/[0.06] py-2.5 px-4 text-sm font-semibold text-white hover:bg-white/10"
            >
              New Settings
            </button>
            <Link
              to="/stats"
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-sky-400/35 bg-sky-500/15 py-2.5 px-4 text-sm font-semibold text-sky-200 hover:bg-sky-500/25"
            >
              <BarChart3 size={15} /> Stats
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (quiz && quizStarted) {
    const question = quiz.questions[currentQuestion];
    const progress = ((currentQuestion + 1) / quiz.questions.length) * 100;

    return (
      <div className="max-w-2xl mx-auto space-y-5">
        <div className="spatial-glass rounded-2xl p-5">
          <div className="flex items-center justify-between gap-3 mb-3">
            <div>
              <h2 className="text-base font-bold text-white">
                Question {currentQuestion + 1} of {quiz.questions.length}
              </h2>
              <p className="text-xs text-slate-400">
                Level {quiz.level} • {question.mode === 'jp_to_en' ? 'Japanese → English' : 'English → Japanese'}
              </p>
            </div>
            <div className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.05] px-3 py-1.5 text-xs font-mono text-sky-300">
              <Clock size={14} />
              <span>{hasTimeLimit ? formatTime(timeLeft) : 'No Limit'}</span>
            </div>
          </div>

          <div className="h-2 w-full rounded-full bg-white/10 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-rose-500 via-orange-400 to-sky-400 transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        <div className="spatial-glass rounded-2xl p-6 space-y-6">
          <div className="text-center space-y-2">
            <div className="flex items-center justify-center gap-2">
              <span className="japanese-text text-3xl sm:text-4xl font-bold text-white">
                {question.question}
              </span>
              {question.mode === 'jp_to_en' && (
                <button
                  type="button"
                  onClick={() => speakWord(question.question)}
                  title="Listen"
                  className="p-2 rounded-xl border border-white/15 bg-white/[0.06] text-sky-300 hover:border-sky-400/50"
                >
                  <Volume2 size={16} />
                </button>
              )}
            </div>
            {question.reading && question.mode === 'jp_to_en' && (
              <p className="text-sm font-medium text-sky-300">{question.reading}</p>
            )}
          </div>

          <div className="space-y-2.5">
            {question.options.map((option, idx) => {
              const chosen = selectedAnswer === option;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setSelectedAnswer(option)}
                  className={`w-full rounded-xl border p-3.5 text-left transition flex items-center gap-3 ${
                    chosen
                      ? 'border-sky-400/65 bg-sky-500/20 text-white shadow-[0_0_20px_-6px_rgba(56,189,248,0.5)]'
                      : 'border-white/10 bg-white/[0.04] text-slate-200 hover:border-white/25 hover:bg-white/[0.08]'
                  }`}
                >
                  <span
                    className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-xs font-bold ${
                      chosen
                        ? 'border-sky-400 bg-sky-500 text-white'
                        : 'border-white/25 text-slate-400'
                    }`}
                  >
                    {idx + 1}
                  </span>
                  <span className="japanese-text text-sm sm:text-base font-medium">{option}</span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={handleNextQuestion}
            disabled={!selectedAnswer}
            className="w-full rounded-xl bg-gradient-to-r from-rose-500 via-orange-500 to-amber-500 py-3 text-sm font-semibold text-white border border-white/25 shadow-[0_6px_24px_-4px_rgba(244,63,94,0.55)] disabled:opacity-40"
          >
            {currentQuestion + 1 === quiz.questions.length ? 'Finish Quiz' : 'Next Question'}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto">
      <div className="spatial-glass rounded-3xl p-6 sm:p-8 space-y-6">
        <div className="text-center">
          <h1 className="text-2xl sm:text-3xl font-bold text-white">Start New Quiz</h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Customize your JLPT level, direction, and timer
          </p>
        </div>

        <div className="space-y-5">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-2">JLPT Level</label>
            <div className="grid grid-cols-5 gap-2">
              {['N5', 'N4', 'N3', 'N2', 'N1'].map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setSettings((s) => ({ ...s, level: lvl }))}
                  className={`rounded-xl border py-2.5 text-sm font-bold transition ${
                    settings.level === lvl
                      ? 'border-rose-400/60 bg-rose-500/20 text-white shadow-[0_0_16px_-4px_rgba(244,63,94,0.55)]'
                      : 'border-white/10 bg-white/[0.04] text-slate-300 hover:text-white'
                  }`}
                >
                  {lvl}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-2">Quiz Mode</label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { value: 'jp_to_en', label: 'JP → EN' },
                { value: 'en_to_jp', label: 'EN → JP' },
                { value: 'mixed', label: 'Mixed' },
              ].map((m) => (
                <button
                  key={m.value}
                  type="button"
                  onClick={() => setSettings((s) => ({ ...s, mode: m.value }))}
                  className={`rounded-xl border py-2.5 text-xs sm:text-sm font-semibold transition ${
                    settings.mode === m.value
                      ? 'border-sky-400/60 bg-sky-500/20 text-white'
                      : 'border-white/10 bg-white/[0.04] text-slate-300 hover:text-white'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">Questions</label>
              <select
                value={settings.count}
                onChange={(e) => setSettings((s) => ({ ...s, count: Number(e.target.value) }))}
                className="w-full rounded-xl border border-white/15 bg-white/[0.06] px-3.5 py-2.5 text-sm text-white outline-none"
              >
                <option value={5} className="bg-slate-900">5 Questions</option>
                <option value={10} className="bg-slate-900">10 Questions</option>
                <option value={12} className="bg-slate-900">12 Questions</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">Time Limit</label>
              <select
                value={settings.timeLimit}
                onChange={(e) => setSettings((s) => ({ ...s, timeLimit: Number(e.target.value) }))}
                className="w-full rounded-xl border border-white/15 bg-white/[0.06] px-3.5 py-2.5 text-sm text-white outline-none"
              >
                <option value={180} className="bg-slate-900">3 Minutes</option>
                <option value={300} className="bg-slate-900">5 Minutes</option>
                <option value={600} className="bg-slate-900">10 Minutes</option>
                <option value={0} className="bg-slate-900">No Limit</option>
              </select>
            </div>
          </div>

          <button
            type="button"
            onClick={startQuiz}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-rose-500 via-orange-500 to-amber-500 py-3.5 text-sm font-semibold text-white border border-white/25 shadow-[0_6px_24px_-4px_rgba(244,63,94,0.6)] hover:brightness-110 transition"
          >
            <Play size={18} />
            Start Quiz
          </button>
        </div>
      </div>
    </div>
  );
};

export default Quiz;
