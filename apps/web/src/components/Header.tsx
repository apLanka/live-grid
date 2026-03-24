import { Link, useLocation } from 'react-router-dom';

type Props = {
  connected: boolean;
};

export function Header({ connected }: Props) {
  const location = useLocation();

  return (
    <header className="bg-white/90 backdrop-blur-xl border-b border-slate-200/50 sticky top-0 z-50">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-18 py-4">
          <Link to="/" className="flex items-center gap-3 group">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 via-blue-600 to-purple-600 flex items-center justify-center shadow-lg shadow-blue-500/25 group-hover:shadow-blue-500/40 transition-shadow">
              <svg
                className="w-5 h-5 text-white"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2.5}
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <div>
              <h1
                className="text-xl font-bold text-slate-800 tracking-tight"
                style={{ fontFamily: 'Manrope, sans-serif' }}
              >
                LiveGrid
              </h1>
              <p className="text-xs text-slate-500 -mt-0.5 hidden sm:block">
                Distributed Live Scoreboard
              </p>
            </div>
          </Link>

          <div className="flex items-center gap-6">
            <nav className="flex items-center gap-1">
              <Link
                to="/"
                className={`px-4 py-2 text-sm font-semibold rounded-xl transition-all ${
                  location.pathname === '/'
                    ? 'bg-blue-50 text-blue-600'
                    : 'text-slate-600 hover:text-blue-600 hover:bg-slate-50'
                }`}
              >
                Leaderboard
              </Link>
              <Link
                to="/about"
                className={`px-4 py-2 text-sm font-semibold rounded-xl transition-all ${
                  location.pathname === '/about'
                    ? 'bg-blue-50 text-blue-600'
                    : 'text-slate-600 hover:text-blue-600 hover:bg-slate-50'
                }`}
              >
                About
              </Link>
            </nav>

            <div className="flex items-center gap-2.5 px-3 py-1.5 bg-slate-50 rounded-full border border-slate-200">
              <span
                className={`w-2.5 h-2.5 rounded-full ${connected ? 'bg-emerald-500 animate-pulse-slow' : 'bg-red-500'}`}
              />
              <span className="text-sm font-medium text-slate-600">
                {connected ? 'Live' : 'Offline'}
              </span>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
