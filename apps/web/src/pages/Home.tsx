import { useMemo, useState } from 'react';
import { useLeaderboard } from '../hooks/useLeaderboard';

function ScoreSubmitForm() {
  const [userId, setUserId] = useState('LG-99234');
  const [username, setUsername] = useState('PlayerOne');
  const [score, setScore] = useState(0);
  const [status, setStatus] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const payload = useMemo(
    () => ({
      userId,
      username,
      score: Number(score),
    }),
    [userId, username, score],
  );

  const submit = async () => {
    setIsSubmitting(true);
    setStatus('Broadcasting...');
    try {
      const res = await fetch('/api/scores', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok) {
        setStatus(`Error: ${json?.message ?? res.status}`);
        setIsSubmitting(false);
        return;
      }
      setStatus(`Submitted: ${json?.eventId ?? 'ok'}`);
    } catch {
      setStatus('Network error');
    }
    setIsSubmitting(false);
  };

  return (
    <div className="bg-surface-container-lowest rounded-xl p-8 ambient-shadow ghost-border">
      <h2 className="text-xl font-bold font-headline mb-6 flex items-center gap-2">
        <span
          className="material-symbols-outlined text-[var(--primary)]"
          style={{ fontVariationSettings: 'FILL 1' }}
        >
          add_chart
        </span>
        Submit Score
      </h2>
      <form
        className="space-y-5"
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
      >
        <div className="space-y-2">
          <label className="block text-xs font-bold uppercase tracking-wider text-on-surface-variant font-label">
            User ID
          </label>
          <input
            value={userId}
            onChange={(e) => setUserId(e.target.value)}
            className="w-full bg-surface-container-low border border-[var(--outline-variant)]/20 rounded-xl px-4 py-3 focus:ring-2 focus:ring-[var(--primary)]/20 focus:border-[var(--primary)] transition-all font-body text-sm"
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
            className="w-full bg-surface-container-low border border-[var(--outline-variant)]/20 rounded-xl px-4 py-3 focus:ring-2 focus:ring-[var(--primary)]/20 focus:border-[var(--primary)] transition-all font-body text-sm"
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
            className="w-full bg-surface-container-low border border-[var(--outline-variant)]/20 rounded-xl px-4 py-3 focus:ring-2 focus:ring-[var(--primary)]/20 focus:border-[var(--primary)] transition-all font-body text-sm"
            placeholder="0.00"
            type="number"
          />
        </div>
        <button
          disabled={isSubmitting}
          className="w-full signature-gradient text-white font-bold py-4 rounded-xl shadow-lg shadow-[var(--primary)]/20 flex items-center justify-center gap-2 active:scale-95 transition-transform disabled:opacity-70"
          type="submit"
        >
          {isSubmitting ? (
            <>
              <span
                className="material-symbols-outlined text-sm animate-spin"
                style={{ fontVariationSettings: 'FILL 1' }}
              >
                sync
              </span>
              Broadcasting...
            </>
          ) : (
            <>
              <span
                className="material-symbols-outlined text-sm"
                style={{ fontVariationSettings: 'FILL 1' }}
              >
                send
              </span>
              Submit Score
            </>
          )}
        </button>
        {status && (
          <p
            className={`text-sm font-medium ${status.startsWith('Error') ? 'text-[var(--error)]' : 'text-[var(--primary)]'}`}
          >
            {status}
          </p>
        )}
      </form>
    </div>
  );
}

function UserRankCard() {
  const { entries } = useLeaderboard();
  const userRank =
    entries.length > 0 ? entries.findIndex((e) => e.userId === 'LG-99234') + 1 : null;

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
          <p className="text-lg font-black font-headline text-[var(--primary)]">
            {userRank ? `#${userRank}` : '#--'}{' '}
            <span className="text-sm font-medium text-slate-400">
              / {entries.length.toLocaleString()}
            </span>
          </p>
        </div>
      </div>
    </div>
  );
}

function LeaderboardTable() {
  const { entries } = useLeaderboard();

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
          {entries.slice(0, 10).map((entry, index) => (
            <LeaderboardRow key={entry.userId} entry={entry} index={index} />
          ))}
        </tbody>
      </table>
      {entries.length > 10 && (
        <div className="p-4 bg-surface-container-low/30 text-center">
          <button className="text-xs font-bold uppercase tracking-widest text-[var(--primary)] hover:underline font-label">
            View All Participants ({entries.length.toLocaleString()})
          </button>
        </div>
      )}
    </div>
  );
}

function LeaderboardRow({ entry, index }: { entry: any; index: number }) {
  const rank = index + 1;

  let rankBg = 'bg-surface-container-low';
  let rankText = 'text-on-surface-variant';

  if (rank === 1) {
    rankBg = 'bg-[var(--tertiary-container)]';
    rankText = 'text-[var(--on-tertiary-fixed)]';
  } else if (rank === 2) {
    rankBg = 'bg-[var(--secondary-fixed-dim)]';
    rankText = 'text-[var(--on-secondary-fixed)]';
  } else if (rank === 3) {
    rankBg = 'bg-[var(--outline-variant)]/40';
    rankText = 'text-on-surface';
  }

  return (
    <tr className="group hover:bg-surface-container-low/30 transition-colors">
      <td className="px-8 py-5">
        <div
          className={`h-10 w-10 flex items-center justify-center rounded-xl font-black ${rankBg} ${rankText} shadow-sm`}
        >
          {rank}
        </div>
      </td>
      <td className="px-6 py-5">
        <div className="flex items-center gap-4">
          <div className="h-10 w-10 rounded-full bg-surface-container-high flex items-center justify-center">
            <span className="material-symbols-outlined text-slate-400">person</span>
          </div>
          <div>
            <p className="font-bold text-on-surface font-headline">
              {entry.username ?? entry.userId}
            </p>
            <p className="text-xs text-on-surface-variant font-body">{entry.userId}</p>
          </div>
        </div>
      </td>
      <td className="px-6 py-5 text-right">
        <span className="text-2xl font-black font-headline text-on-surface tracking-tighter">
          {entry.score.toLocaleString()}
        </span>
      </td>
    </tr>
  );
}

export function Home() {
  return (
    <div className="animate-fade-in">
      {/* Hero Section */}
      <section className="text-center space-y-4 mb-12">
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
          <LeaderboardTable />
        </section>
      </div>
    </div>
  );
}
