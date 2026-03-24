import { Link, useLocation } from 'react-router-dom';

export function Header() {
  const location = useLocation();

  return (
    <header className="fixed top-0 w-full z-50 bg-white/70 backdrop-blur-xl shadow-[0px_20px_40px_rgba(25,28,30,0.06)]">
      <div className="flex items-center justify-between px-6 py-4 max-w-screen-2xl mx-auto">
        <div className="flex items-center gap-8">
          <Link to="/" className="flex items-center gap-3 group">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center shadow-lg">
              <span
                className="material-symbols-outlined text-white"
                style={{ fontVariationSettings: 'FILL 1' }}
              >
                bolt
              </span>
            </div>
            <span className="text-2xl font-black tracking-tighter text-blue-700 font-headline">
              LiveGrid
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-6">
            <Link
              to="/"
              className={`font-headline font-bold tracking-tight transition-colors ${
                location.pathname === '/'
                  ? 'text-blue-700 border-b-2 border-blue-600 pb-1'
                  : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              Dashboard
            </Link>
            <span className="text-slate-500 hover:text-slate-900 transition-colors font-headline font-bold tracking-tight cursor-pointer">
              Leagues
            </span>
            <span className="text-slate-500 hover:text-slate-900 transition-colors font-headline font-bold tracking-tight cursor-pointer">
              History
            </span>
            <span className="text-slate-500 hover:text-slate-900 transition-colors font-headline font-bold tracking-tight cursor-pointer">
              Analytics
            </span>
          </nav>
        </div>

        <div className="flex items-center gap-4">
          {/* Connection Status Indicator */}
          <div className="flex items-center gap-2 bg-primary-container/10 px-3 py-1.5 rounded-full">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
            </span>
            <span className="text-[10px] font-bold uppercase tracking-widest text-primary font-label">
              Connected
            </span>
          </div>

          <button className="material-symbols-outlined text-slate-500 hover:bg-slate-50 p-2 rounded-full transition-all active:scale-95">
            sensors
          </button>
        </div>
      </div>
    </header>
  );
}
