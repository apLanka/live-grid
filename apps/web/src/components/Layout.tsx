import { Outlet } from 'react-router-dom';
import { Header } from './Header';
import { useLeaderboard } from '../hooks/useLeaderboard';

function MobileNav() {
  return (
    <nav className="md:hidden fixed bottom-0 left-0 w-full flex justify-around items-center px-4 py-3 pb-safe bg-white border-t border-slate-100 shadow-[0_-4px_12px_rgba(0,0,0,0.03)] z-50">
      <a
        className="flex flex-col items-center justify-center bg-blue-50 text-blue-700 rounded-2xl px-5 py-2 active:scale-90 transition-transform duration-150"
        href="#"
      >
        <span
          className="material-symbols-outlined"
          data-icon="grid_view"
          style={{ fontVariationSettings: "'FILL' 1" }}
        >
          grid_view
        </span>
        <span className="font-['Inter'] text-[11px] font-semibold uppercase tracking-wider mt-1">
          Live
        </span>
      </a>
      <a
        className="flex flex-col items-center justify-center text-slate-400 px-5 py-2 active:scale-90 transition-transform duration-150 hover:text-blue-500"
        href="#"
      >
        <span className="material-symbols-outlined" data-icon="emoji_events">
          emoji_events
        </span>
        <span className="font-['Inter'] text-[11px] font-semibold uppercase tracking-wider mt-1">
          Standings
        </span>
      </a>
      <a
        className="flex flex-col items-center justify-center text-slate-400 px-5 py-2 active:scale-90 transition-transform duration-150 hover:text-blue-500"
        href="#"
      >
        <span className="material-symbols-outlined" data-icon="article">
          article
        </span>
        <span className="font-['Inter'] text-[11px] font-semibold uppercase tracking-wider mt-1">
          News
        </span>
      </a>
      <a
        className="flex flex-col items-center justify-center text-slate-400 px-5 py-2 active:scale-90 transition-transform duration-150 hover:text-blue-500"
        href="#"
      >
        <span className="material-symbols-outlined" data-icon="account_circle">
          account_circle
        </span>
        <span className="font-['Inter'] text-[11px] font-semibold uppercase tracking-wider mt-1">
          Profile
        </span>
      </a>
    </nav>
  );
}

export function Layout() {
  const { connected } = useLeaderboard();

  return (
    <div className="min-h-screen pb-24 md:pb-0">
      <Header connected={connected} />
      <Outlet />
      <MobileNav />
    </div>
  );
}
