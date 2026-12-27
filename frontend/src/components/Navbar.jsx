import { Link, useLocation } from 'react-router-dom';
import { Home, BookOpen, BarChart3, Brain } from 'lucide-react';

const LEVELS = ['N5', 'N4', 'N3', 'N2', 'N1'];

const Navbar = ({ user, onChangeLevel }) => {
  const location = useLocation();

  const navItems = [
    { path: '/', icon: Home, label: 'Home' },
    { path: '/quiz', icon: Brain, label: 'Quiz' },
    { path: '/vocabulary', icon: BookOpen, label: 'Vocabulary' },
    { path: '/stats', icon: BarChart3, label: 'Stats' },
  ];

  return (
    <div className="pt-4 px-4 sm:px-6 relative z-30">
      <nav className="max-w-7xl mx-auto spatial-glass rounded-2xl px-4 sm:px-5 py-2.5 flex flex-wrap items-center justify-between gap-3">
        <Link to="/" className="flex items-center gap-2.5 shrink-0">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-rose-500 via-orange-500 to-amber-500 text-base font-extrabold text-white border border-white/30 shadow-[0_0_18px_rgba(244,63,94,0.6)]">
            日
          </div>
          <div>
            <span className="text-base font-bold tracking-tight text-white">JLPT Master</span>
            <p className="text-[11px] text-slate-400 leading-tight">N5–N1 Japanese Studio</p>
          </div>
        </Link>

        <div className="flex items-center gap-1 sm:gap-1.5 flex-wrap">
          {navItems.map((item) => {
            const active = location.pathname === item.path;
            const NavIcon = item.icon;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition ${
                  active
                    ? 'bg-gradient-to-r from-rose-500/25 to-orange-500/25 text-white border-rose-400/45 shadow-[0_4px_18px_-2px_rgba(244,63,94,0.45)]'
                    : 'text-slate-300 border-transparent hover:text-white hover:bg-white/10'
                }`}
              >
                {NavIcon && <NavIcon size={15} />}
                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          <label className="text-[11px] text-slate-400 hidden sm:inline">Target:</label>
          <select
            aria-label="Target JLPT Level"
            value={user.level}
            onChange={(e) => onChangeLevel?.(e.target.value)}
            className="rounded-xl border border-white/15 bg-white/[0.06] px-2.5 py-1 text-xs font-bold text-rose-300 outline-none focus:border-rose-400/60"
          >
            {LEVELS.map((lvl) => (
              <option key={lvl} value={lvl} className="bg-slate-900 text-white">
                {lvl}
              </option>
            ))}
          </select>
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-sky-400 to-indigo-500 text-xs font-bold text-white border border-white/20">
            {user.name[0]}
          </div>
        </div>
      </nav>
    </div>
  );
};

export default Navbar;
