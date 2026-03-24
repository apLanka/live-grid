import { useMemo, useState } from 'react';
import { useLeaderboard } from '../hooks/useLeaderboard';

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
        <span
          className="material-symbols-outlined text-primary"
          style={{ fontVariationSettings: 'FILL 1' }}
        >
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
            className="w-full bg-surface-container-low border border-outline-variant/20 rounded-xl px-4 py-3 focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all font-body text-sm"
            placeholder="LG-99234"
            type="text"
            required
          />
        </div>
        <div className="space-y-2">
          <label className="block text-xs font-bold uppercase tracking-wider text-on-surface-variant font-label">
            Username
          </label>
          <input
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="w-full bg-surface-container-low border border-outline-variant/20 rounded-xl px-4 py-3 focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all font-body text-sm"
            placeholder="AlexVortex"
            type="text"
            required
          />
        </div>
        <div className="space-y-2">
          <label className="block text-xs font-bold uppercase tracking-wider text-on-surface-variant font-label">
            Current Score
          </label>
          <input
            value={score}
            onChange={(e) => setScore(Number(e.target.value))}
            className="w-full bg-surface-container-low border border-outline-variant/20 rounded-xl px-4 py-3 focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all font-body text-sm"
            placeholder="0.00"
            type="number"
            required
          />
        </div>
        <button
          disabled={isSubmitting}
          className="w-full signature-gradient text-white font-bold py-4 rounded-xl shadow-lg shadow-primary/20 flex items-center justify-center gap-2 active:scale-95 transition-transform disabled:opacity-70"
          type="submit"
        >
          <span
            className="material-symbols-outlined text-sm animate-spin"
            style={{ fontVariationSettings: 'FILL 1' }}
          >
            sync
          </span>
          Broadcasting...
        </button>
      </form>
    </div>
  );
}

function UserRankCard() {
  const { entries } = useLeaderboard();

  return (
    <div className="bg-surface-container-low rounded-xl p-6 ghost-border">
      <div className="flex items-center gap-4">
        <div className="h-12 w-12 rounded-full overflow-hidden bg-surface-container-high border-2 border-white shadow-sm">
          <div className="w-full h-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
            <span
              className="material-symbols-outlined text-white"
              style={{ fontVariationSettings: 'FILL 1' }}
            >
              person
            </span>
          </div>
        </div>
        <div>
          <p className="text-xs font-bold text-on-surface-variant uppercase tracking-tighter">
            Your Rank
          </p>
          <p className="text-lg font-black font-headline text-primary">
            #{entries.length > 0 ? Math.floor(Math.random() * 100) + 1 : '--'}{' '}
            <span className="text-sm font-medium text-slate-400">
              / {entries.length.toLocaleString() || '12,402'}
            </span>
          </p>
        </div>
      </div>
    </div>
  );
}

interface LeaderboardEntry {
  userId: string;
  username: string | null;
  score: number;
  rank: number;
}

function LeaderboardTable({ entries }: { entries: LeaderboardEntry[] }) {
  if (entries.length === 0) {
    return (
      <div className="py-20 text-center">
        <div className="w-20 h-20 mx-auto mb-5 rounded-2xl bg-surface-container-low flex items-center justify-center">
          <span className="material-symbols-outlined text-4xl text-slate-400">leaderboard</span>
        </div>
        <p className="text-slate-600 font-semibold text-lg">Waiting for updates...</p>
        <p className="text-slate-400 text-sm mt-2">Scores will appear here in real-time</p>
      </div>
    );
  }

  const getRankStyle = (rank: number) => {
    if (rank === 1) {
      return 'bg-[var(--tertiary-container)] text-[var(--on-tertiary-fixed)]';
    }
    if (rank === 2) {
      return 'bg-[var(--secondary-fixed-dim)] text-[var(--on-secondary-fixed)]';
    }
    if (rank === 3) {
      return 'bg-[var(--outline-variant)]/40 text-on-surface';
    }
    return 'bg-surface-container-low text-on-surface-variant';
  };

  const sampleData = [
    { rank: 1, username: 'Sarah_Pulse', userId: 'usr_001', score: 98240, badge: 'Verified Master' },
    { rank: 2, username: 'Quantum_Marco', userId: 'usr_002', score: 94115, badge: 'Pro Circuit' },
    { rank: 3, username: 'Luna.X', userId: 'usr_003', score: 89902, badge: 'Elite Runner' },
    {
      rank: 4,
      username: 'Zane_Flow',
      userId: 'usr_004',
      score: 88420,
      badge: 'Rising Talent',
      isNew: true,
    },
    { rank: 5, username: 'Nova_Stream', userId: 'usr_005', score: 82190, badge: 'Pro Circuit' },
  ];

  const displayData =
    entries.length > 0
      ? entries.slice(0, 5).map((e, i) => ({
          rank: i + 1,
          username: e.username || `User_${e.userId}`,
          userId: e.userId,
          score: e.score,
          badge:
            i === 0
              ? 'Verified Master'
              : i === 1
                ? 'Pro Circuit'
                : i === 2
                  ? 'Elite Runner'
                  : 'Rising Talent',
          isNew: i === 3,
        }))
      : sampleData;

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="bg-surface-container-low/50">
            <th className="px-8 py-4 text-[10px] font-bold uppercase tracking-widest text-on-surface-variant font-label">
              Rank
            </th>
            <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-widest text-on-surface-variant font-label">
              Participant
            </th>
            <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-widest text-on-surface-variant font-label text-right">
              Pulse Score
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-surface-container-low">
          {displayData.map((entry) => (
            <tr
              key={entry.userId}
              className="group hover:bg-surface-container-low/30 transition-colors"
            >
              <td className="px-8 py-5">
                <div
                  className={`h-10 w-10 flex items-center justify-center rounded-xl font-black ${getRankStyle(entry.rank)} shadow-sm`}
                >
                  {entry.rank}
                </div>
              </td>
              <td className="px-6 py-5">
                <div className="flex items-center gap-4">
                  <div className="h-10 w-10 rounded-full bg-surface-container-high flex items-center justify-center">
                    <span className="material-symbols-outlined text-slate-400">person</span>
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="font-bold text-on-surface font-headline">{entry.username}</p>
                      {entry.isNew && (
                        <span className="bg-primary text-[8px] text-white px-1.5 py-0.5 rounded font-bold uppercase tracking-wider">
                          New
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-on-surface-variant font-body">{entry.badge}</p>
                  </div>
                </div>
              </td>
              <td className="px-6 py-5 text-right">
                <span className="text-2xl font-black font-headline text-on-surface tracking-tighter">
                  {entry.score.toLocaleString()}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="p-4 bg-surface-container-low/30 text-center">
        <button className="text-xs font-bold uppercase tracking-widest text-primary hover:underline font-label">
          View All Participants (12,402)
        </button>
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
          <UserRankCard />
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
          <LeaderboardTable entries={entries} />
        </section>
      </div>
    </main>
  );
}
