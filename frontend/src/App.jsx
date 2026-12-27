import { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Quiz from './pages/Quiz';
import Vocabulary from './pages/Vocabulary';
import Stats from './pages/Stats';

function App() {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('jlpt_user_profile');
      if (saved) return JSON.parse(saved);
    } catch {
      // Ignore storage errors
    }
    return { name: 'Student', level: 'N5' };
  });

  useEffect(() => {
    try {
      localStorage.setItem('jlpt_user_profile', JSON.stringify(user));
    } catch {
      // Ignore storage errors
    }
  }, [user]);

  const setLevel = (level) => setUser((prev) => ({ ...prev, level }));

  return (
    <Router>
      <div className="spatial-jp-bg min-h-screen text-slate-100 relative overflow-x-hidden">
        <div className="pointer-events-none fixed inset-0 overflow-hidden z-0">
          <div className="absolute -top-24 right-1/4 h-[480px] w-[150px] rotate-[-28deg] rounded-full bg-gradient-to-b from-rose-500/15 via-indigo-500/10 to-transparent blur-3xl" />
          <div className="absolute top-1/3 left-1/4 h-[420px] w-[140px] rotate-[-28deg] rounded-full bg-gradient-to-b from-sky-400/15 via-blue-500/10 to-transparent blur-3xl" />
        </div>

        <Navbar user={user} onChangeLevel={setLevel} />

        <main className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 py-6">
          <Routes>
            <Route path="/" element={<Home user={user} onChangeLevel={setLevel} />} />
            <Route path="/quiz" element={<Quiz user={user} />} />
            <Route path="/vocabulary" element={<Vocabulary user={user} />} />
            <Route path="/stats" element={<Stats />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;
