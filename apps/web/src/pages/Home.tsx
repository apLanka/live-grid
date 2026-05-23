import { useMemo, useState } from 'react';
import { useLeaderboard } from '../hooks/useLeaderboard';
import { Leaderboard } from '../components/Leaderboard';
import { ScoreSimulator } from '../components/ScoreSimulator';

function ScoreSubmitForm() {
  const [userId, setUserId] = useState('LG-99234');
  const [username, setUsername] = useState('AlexVortex');
  const [score, setScore] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const payload = useMemo(
    () => ({
      userId,
      username,
      score: Number(score),
    }),
    [userId, username, score],
  );

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await fetch('/api/scores', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(payload),
      });
    } catch (error) {
      console.error('Failed to submit score:', error);
    }
    setIsSubmitting(false);
  };

  return (
    <div className="bg-surface-container-lowest rounded-xl p-8 ambient-shadow ghost-border">
      <h2 className="text-xl font-bold font-headline mb-6 flex items-center gap-2">
        <span className="material-symbols-outlined text-primary" data-icon="add_chart">
          add_chart
        </span>
        Submit Score
      </h2>
      <form className="space-y-5" onSubmit={submit}>
        <div className="space-y-2">
          <label className="block text-xs font-bold uppercase tracking-wider text-on-surface-variant font-label">
            User ID
          </label>
          <input
            value={userId}
            onChange={(e) => setUserId(e.target.value)}
            className="w-full bg-surface-container-low border-outline-variant/20 rounded-xl px-4 py-3 focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all font-body text-sm"
            placeholder="LG-99234"
            type="text"
          />
        </div>
        <div className="space-y-2">
          <label className="block text-xs font-bold uppercase tracking-wider text-on-surface-variant font-label">
            Username
          </label>
          <input
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="w-full bg-surface-container-low border-outline-variant/20 rounded-xl px-4 py-3 focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all font-body text-sm"
            placeholder="AlexVortex"
            type="text"
          />
        </div>
        <div className="space-y-2">
          <label className="block text-xs font-bold uppercase tracking-wider text-on-surface-variant font-label">
            Current Score
          </label>
          <input
            value={score}
            onChange={(e) => setScore(Number(e.target.value))}
            className="w-full bg-surface-container-low border-outline-variant/20 rounded-xl px-4 py-3 focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all font-body text-sm"
            placeholder="0.00"
            type="number"
          />
        </div>
        <button
          disabled={isSubmitting}
          className="w-full signature-gradient text-white font-bold py-4 rounded-xl shadow-lg shadow-primary/20 flex items-center justify-center gap-2 active:scale-95 transition-transform disabled:opacity-70"
          type="submit"
        >
          {isSubmitting ? (
            <>
              <span className="material-symbols-outlined text-sm animate-spin" data-icon="sync">
                sync
              </span>
              Broadcasting...
            </>
          ) : (
            <>
              <span className="material-symbols-outlined text-sm" data-icon="send">
                send
              </span>
              Submit Score
            </>
          )}
        </button>
      </form>
    </div>
  );
}

function UserRankCard({
  entries,
}: {
  entries: { rank: number; userId: string; username: string | null }[];
}) {
  const total = entries.length;
  const userEntry = total > 0 ? entries[0] : null;
  const avatarSeed = userEntry ? userEntry.username || userEntry.userId : null;
  const avatarUrl = avatarSeed
    ? `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(avatarSeed)}&backgroundColor=b6e3f4,c0aede,d1d4f9,ffd5dc,ffdfbf`
    : null;

  return (
    <div className="bg-surface-container-low rounded-xl p-6 ghost-border">
      <div className="flex items-center gap-4">
        <div className="h-12 w-12 rounded-full overflow-hidden bg-surface-container-high border-2 border-white shadow-sm">
          {avatarUrl ? (
            <img alt="User" src={avatarUrl} />
          ) : (
            <div className="w-full h-full bg-surface-container-high flex items-center justify-center">
              <span className="material-symbols-outlined text-slate-400">person</span>
            </div>
          )}
        </div>
        <div>
          <p className="text-xs font-bold text-on-surface-variant uppercase tracking-tighter">
            Your Rank
          </p>
          <p className="text-lg font-black font-headline text-primary">
            {userEntry ? `#${userEntry.rank}` : '---'}{' '}
            <span className="text-sm font-medium text-slate-400">
              / {total > 0 ? total.toLocaleString() : '---'}
            </span>
          </p>
        </div>
      </div>
    </div>
  );
}

export function Home() {
  const { entries } = useLeaderboard();

  return (
    <main className="pt-28 pb-12 px-6 max-w-5xl mx-auto space-y-12">
      {/* Hero Section */}
      <section className="text-center space-y-4">
        <h1 className="text-5xl font-extrabold tracking-tighter font-headline text-on-surface">
          Global Leaderboard
        </h1>
        <p className="text-on-surface-variant max-w-xl mx-auto font-body">
          Real-time competitive ranking updated every second. Track your progress and rise through
          the ranks of the LiveGrid elite.
        </p>
      </section>

      {/* Bento Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        {/* Left Column: Score Submission Form */}
        <aside className="lg:col-span-1 space-y-6">
          <ScoreSubmitForm />
          <UserRankCard entries={entries} />
          <ScoreSimulator />
        </aside>

        {/* Right Column: Leaderboard Table */}
        <section className="lg:col-span-2 bg-surface-container-lowest rounded-xl ambient-shadow ghost-border overflow-hidden">
          <div className="p-6 border-b border-surface-container-low flex items-center justify-between">
            <h3 className="text-lg font-bold font-headline">Live Rankings</h3>
            <div className="flex gap-2">
              <span className="bg-surface-container-low px-3 py-1 rounded-full text-[10px] font-bold text-on-surface-variant uppercase">
                Global
              </span>
              <span className="bg-surface-container-low px-3 py-1 rounded-full text-[10px] font-bold text-on-surface-variant uppercase">
                Last 24h
              </span>
            </div>
          </div>
          <Leaderboard entries={entries} />
        </section>
      </div>
    </main>
  );
}
