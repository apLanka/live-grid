import { Link, useLocation } from 'react-router-dom';

type Props = {
  connected: boolean;
};

export function Header({ connected }: Props) {
  const location = useLocation();

  return (
    <header className="fixed top-0 w-full z-50 bg-white/70 backdrop-blur-xl shadow-[0px_20px_40px_rgba(25,28,30,0.06)]">
      <div className="flex items-center justify-between px-6 py-4 max-w-screen-2xl mx-auto">
        <div className="flex items-center gap-8">
          <Link to="/">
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
          <div
            className={`flex items-center gap-2 px-3 py-1.5 rounded-full ${
              connected ? 'bg-primary-container/10' : 'bg-error-container'
            }`}
          >
            <span className="relative flex h-2 w-2">
              {connected && (
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
              )}
              <span
                className={`relative inline-flex rounded-full h-2 w-2 ${
                  connected ? 'bg-primary' : 'bg-error'
                }`}
              ></span>
            </span>
            <span
              className={`text-[10px] font-bold uppercase tracking-widest font-label ${
                connected ? 'text-primary' : 'text-on-error-container'
              }`}
            >
              {connected ? 'Connected' : 'Disconnected'}
            </span>
          </div>

          <button
            className="material-symbols-outlined text-slate-500 hover:bg-slate-50 p-2 rounded-full transition-all active:scale-95"
            data-icon="sensors"
          >
            sensors
          </button>
        </div>
      </div>
    </header>
  );
}
