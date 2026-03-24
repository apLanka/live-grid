import { Outlet } from 'react-router-dom';
import { Header } from './Header';
import { useLeaderboard } from '../hooks/useLeaderboard';

export function Layout() {
  const { connected } = useLeaderboard();

  return (
    <div className="min-h-screen">
      <Header connected={connected} />
      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Outlet />
      </main>
    </div>
  );
}
