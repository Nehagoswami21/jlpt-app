import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, BookOpen, Volume2, Layers, LayoutGrid, CheckCircle2, ChevronLeft, ChevronRight, RotateCw } from 'lucide-react';
import { jlptApi } from '../services/jlptApi';
import { JLPT_LEVEL_META } from '../data/jlptData';

const LEVEL_BADGE_MAP = Object.fromEntries(JLPT_LEVEL_META.map((l) => [l.name, l.badge]));

const Vocabulary = ({ user }) => {
  const [searchParams] = useSearchParams();
  const initialLevel = searchParams.get('level') || user?.level || 'N5';
  const initialMode = searchParams.get('mode') === 'flashcards' ? 'flashcards' : 'grid';

  const [vocabulary, setVocabulary] = useState([]);
  const [selectedLevel, setSelectedLevel] = useState(initialLevel);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPos, setSelectedPos] = useState('all');
  const [viewMode, setViewMode] = useState(initialMode);
  const [loading, setLoading] = useState(false);
  const [mastered, setMastered] = useState(() => jlptApi.getMasteredWords());
  const [cardIndex, setCardIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);

  useEffect(() => {
    let active = true;
    const loadVocab = async () => {
      setLoading(true);
      const data = await jlptApi.getVocabulary(selectedLevel);
      if (!active) return;
      setVocabulary(data.words || []);
      setCardIndex(0);
      setFlipped(false);
      setLoading(false);
    };
    loadVocab();
    return () => {
      active = false;
    };
  }, [selectedLevel]);

  const speakWord = (text, e) => {
    if (e) e.stopPropagation();
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'ja-JP';
      utterance.rate = 0.85;
      window.speechSynthesis.speak(utterance);
    }
  };

  const handleToggleMastered = (wordText, e) => {
    if (e) e.stopPropagation();
    const updated = jlptApi.toggleMasteredWord(wordText);
    setMastered(updated);
  };

  const posOptions = Array.from(new Set(vocabulary.map((w) => w.pos))).sort();

  const filteredVocab = vocabulary.filter((word) => {
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      word.word.toLowerCase().includes(q) ||
      word.reading.toLowerCase().includes(q) ||
      word.meaning.toLowerCase().includes(q);
    const matchesPos = selectedPos === 'all' || word.pos === selectedPos;
    return matchesSearch && matchesPos;
  });

  const safeIndex = filteredVocab.length > 0 ? cardIndex % filteredVocab.length : 0;
  const activeCard = filteredVocab[safeIndex];

  return (
    <div className="space-y-6">
      {/* Header & Mode Switch */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
            JLPT Vocabulary &amp; Flashcards
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Browse curated N5–N1 words, hear Japanese pronunciation, and flip interactive 3D study cards
          </p>
        </div>

        <div className="inline-flex items-center gap-1.5 spatial-glass rounded-xl p-1">
          <button
            type="button"
            onClick={() => setViewMode('grid')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
              viewMode === 'grid'
                ? 'bg-sky-500/25 text-white border border-sky-400/50'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            <LayoutGrid size={14} />
            Grid View
          </button>
          <button
            type="button"
            onClick={() => setViewMode('flashcards')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
              viewMode === 'flashcards'
                ? 'bg-rose-500/25 text-white border border-rose-400/50'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            <Layers size={14} />
            3D Flashcards
          </button>
        </div>
      </div>

      {/* Controls */}
      <div className="spatial-glass rounded-2xl p-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">JLPT Level</label>
            <select
              value={selectedLevel}
              onChange={(e) => {
                setSelectedLevel(e.target.value);
                setSelectedPos('all');
              }}
              className="w-full rounded-xl border border-white/15 bg-white/[0.06] px-3.5 py-2 text-sm text-white outline-none focus:border-sky-400/60"
            >
              <option value="ALL" className="bg-slate-900">All Levels (N5–N1)</option>
              <option value="N5" className="bg-slate-900">N5 - Beginner</option>
              <option value="N4" className="bg-slate-900">N4 - Elementary</option>
              <option value="N3" className="bg-slate-900">N3 - Intermediate</option>
              <option value="N2" className="bg-slate-900">N2 - Upper Intermediate</option>
              <option value="N1" className="bg-slate-900">N1 - Advanced</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">Search Word / Romaji / Meaning</label>
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={15} />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setCardIndex(0);
                }}
                placeholder="Search Japanese, romaji, or English..."
                className="w-full rounded-xl border border-white/15 bg-white/[0.06] pl-9 pr-3.5 py-2 text-sm text-white placeholder-slate-400 outline-none focus:border-sky-400/60"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">Part of Speech</label>
            <select
              value={selectedPos}
              onChange={(e) => {
                setSelectedPos(e.target.value);
                setCardIndex(0);
              }}
              className="w-full rounded-xl border border-white/15 bg-white/[0.06] px-3.5 py-2 text-sm text-white outline-none focus:border-sky-400/60"
            >
              <option value="all" className="bg-slate-900">All Types</option>
              {posOptions.map((pos) => (
                <option key={pos} value={pos} className="bg-slate-900 capitalize">
                  {pos}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Results Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
        <span>
          Showing <strong className="text-white">{filteredVocab.length}</strong> word{filteredVocab.length !== 1 ? 's' : ''} •{' '}
          <strong className="text-emerald-300">{mastered.length}</strong> mastered overall
        </span>
        {(searchQuery || selectedPos !== 'all') && (
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setSelectedPos('all');
            }}
            className="text-sky-300 hover:text-white font-semibold"
          >
            Reset Filters
          </button>
        )}
      </div>

      {loading && (
        <div className="spatial-glass rounded-2xl p-12 text-center text-sm text-slate-300">
          Loading vocabulary...
        </div>
      )}

      {/* 3D Flashcards Mode */}
      {!loading && viewMode === 'flashcards' && activeCard && (
        <div className="max-w-xl mx-auto space-y-4">
          <div
            onClick={() => setFlipped((f) => !f)}
            className="perspective-1000 cursor-pointer select-none"
          >
            <div
              className={`relative h-72 w-full transition-transform duration-500 preserve-3d ${
                flipped ? 'rotate-y-180' : ''
              }`}
            >
              {/* Front */}
              <div className="absolute inset-0 backface-hidden spatial-glass rounded-3xl p-6 flex flex-col justify-between items-center text-center">
                <div className="w-full flex justify-between items-center">
                  <span className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${LEVEL_BADGE_MAP[activeCard.level] || ''}`}>
                    {activeCard.level}
                  </span>
                  <span className="text-[11px] text-slate-400 inline-flex items-center gap-1">
                    <RotateCw size={12} /> Click card to flip
                  </span>
                </div>

                <div className="space-y-3">
                  <div className="japanese-text text-5xl font-bold text-white">
                    {activeCard.word}
                  </div>
                  <button
                    type="button"
                    onClick={(e) => speakWord(activeCard.word, e)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-sky-400/40 bg-sky-500/15 px-3.5 py-1 text-xs font-semibold text-sky-300 hover:bg-sky-500/25"
                  >
                    <Volume2 size={14} /> Listen
                  </button>
                </div>

                <span className="text-xs capitalize text-slate-400">{activeCard.pos}</span>
              </div>

              {/* Back */}
              <div className="absolute inset-0 backface-hidden rotate-y-180 spatial-glass rounded-3xl p-6 flex flex-col justify-between items-center text-center border border-sky-400/40">
                <div className="w-full flex justify-between items-center">
                  <span className="text-xs font-semibold text-sky-300">{activeCard.reading}</span>
                  <span className="text-[11px] text-slate-400">Back • Meaning</span>
                </div>

                <div className="space-y-2">
                  <div className="text-2xl sm:text-3xl font-extrabold text-amber-300">
                    {activeCard.meaning}
                  </div>
                  {activeCard.example && (
                    <p className="japanese-text text-xs text-slate-300 max-w-md pt-2">
                      {activeCard.example}
                    </p>
                  )}
                </div>

                <button
                  type="button"
                  onClick={(e) => handleToggleMastered(activeCard.word, e)}
                  className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-1.5 text-xs font-semibold transition ${
                    mastered.includes(activeCard.word)
                      ? 'border-emerald-400/50 bg-emerald-500/20 text-emerald-200'
                      : 'border-white/15 bg-white/[0.06] text-slate-200 hover:border-emerald-400/40'
                  }`}
                >
                  <CheckCircle2 size={14} />
                  {mastered.includes(activeCard.word) ? 'Mastered ✓' : 'Mark as Mastered'}
                </button>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => {
                setFlipped(false);
                setCardIndex((i) => (i - 1 + filteredVocab.length) % filteredVocab.length);
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.06] px-4 py-2 text-xs font-semibold text-white hover:bg-white/10"
            >
              <ChevronLeft size={16} /> Prev
            </button>
            <span className="text-xs font-semibold text-slate-300">
              Card {safeIndex + 1} / {filteredVocab.length}
            </span>
            <button
              type="button"
              onClick={() => {
                setFlipped(false);
                setCardIndex((i) => (i + 1) % filteredVocab.length);
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.06] px-4 py-2 text-xs font-semibold text-white hover:bg-white/10"
            >
              Next <ChevronRight size={16} />
            </button>
          </div>
        </div>
      )}

      {/* Grid View */}
      {!loading && viewMode === 'grid' && filteredVocab.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredVocab.map((word) => {
            const isMastered = mastered.includes(word.word);
            return (
              <div
                key={`${word.level}-${word.word}`}
                className={`spatial-glass rounded-2xl p-5 flex flex-col justify-between transition ${
                  isMastered ? 'border-emerald-400/40' : 'hover:border-white/25'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div className="flex items-center gap-2">
                      <span className="japanese-text text-2xl font-bold text-white">{word.word}</span>
                      <button
                        type="button"
                        onClick={() => speakWord(word.word)}
                        title="Pronounce"
                        className="p-1.5 rounded-lg border border-white/10 bg-white/[0.04] text-sky-300 hover:border-sky-400/50 transition"
                      >
                        <Volume2 size={14} />
                      </button>
                    </div>
                    <span className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${LEVEL_BADGE_MAP[word.level] || ''}`}>
                      {word.level}
                    </span>
                  </div>

                  <p className="text-xs font-medium text-sky-300">{word.reading}</p>
                  <p className="text-base font-bold text-white mt-1 mb-2">{word.meaning}</p>
                  {word.example && (
                    <p className="japanese-text text-xs text-slate-400 border-t border-white/10 pt-2">
                      {word.example}
                    </p>
                  )}
                </div>

                <div className="flex items-center justify-between pt-3 mt-3 border-t border-white/10 text-[11px]">
                  <span className="capitalize text-slate-400">{word.pos}</span>
                  <button
                    type="button"
                    onClick={() => handleToggleMastered(word.word)}
                    className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 font-semibold transition ${
                      isMastered
                        ? 'border-emerald-400/45 bg-emerald-500/15 text-emerald-300'
                        : 'border-white/15 bg-white/[0.05] text-slate-300 hover:text-white'
                    }`}
                  >
                    <CheckCircle2 size={12} />
                    {isMastered ? 'Mastered' : 'Master'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {!loading && filteredVocab.length === 0 && (
        <div className="spatial-glass rounded-2xl p-12 text-center space-y-2">
          <BookOpen className="mx-auto text-slate-400" size={32} />
          <h3 className="text-base font-bold text-white">No vocabulary found</h3>
          <p className="text-xs text-slate-400">Try clearing your search terms or selecting another level.</p>
        </div>
      )}
    </div>
  );
};

export default Vocabulary;
