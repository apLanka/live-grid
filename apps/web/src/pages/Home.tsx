import { useMemo, useState } from 'react';
import { useLeaderboard } from '../hooks/useLeaderboard';
import { Leaderboard } from '../components/Leaderboard';
import { ConnectionStatus } from '../components/ConnectionStatus';

function ScoreSubmitForm() {
  const [userId, setUserId] = useState('usr_dev_001');
  const [username, setUsername] = useState('DevPlayer');
  const [score, setScore] = useState(100);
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
    setStatus('Submitting...');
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
      setStatus(`Queued: ${json?.eventId ?? 'ok'}`);
    } catch {
      setStatus('Network error');
    }
    setIsSubmitting(false);
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-5">
      <div className="flex items-center gap-2 mb-4">
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
          <svg
            className="w-4 h-4 text-white"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
          </svg>
        </div>
        <h2 className="font-bold text-slate-800">Submit Score</h2>
      </div>

      <div className="space-y-3">
        <div>
          <label className="block text-xs font-medium text-slate-500 mb-1">User ID</label>
          <input
            value={userId}
            onChange={(e) => setUserId(e.target.value)}
            className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
            placeholder="Enter user ID"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-500 mb-1">Username</label>
          <input
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
            placeholder="Enter username"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-500 mb-1">Score</label>
          <input
            type="number"
            value={score}
            onChange={(e) => setScore(Number(e.target.value))}
            min={0}
            className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
            placeholder="Enter score"
          />
        </div>
      </div>

      <div className="mt-4">
        <button
          onClick={submit}
          disabled={isSubmitting}
          className="w-full py-2.5 px-4 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white font-medium rounded-lg transition-colors flex items-center justify-center gap-2"
        >
          {isSubmitting ? (
            <>
              <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                />
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                />
              </svg>
              Submitting...
            </>
          ) : (
            <>
              <svg
                className="w-4 h-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
              </svg>
              Submit Score
            </>
          )}
        </button>
        {status && (
          <p
            className={`mt-2 text-xs font-medium ${status.startsWith('Error') ? 'text-red-500' : 'text-emerald-600'}`}
          >
            {status}
          </p>
        )}
      </div>
    </div>
  );
}

export function Home() {
  const { connected, entries } = useLeaderboard();

  return (
    <div className="animate-fade-in">
      <div className="grid lg:grid-cols-[1fr_340px] gap-6">
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center shadow-lg shadow-amber-500/20">
                <svg
                  className="w-5 h-5 text-white"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
                  />
                </svg>
              </div>
              <div>
                <h2 className="font-bold text-slate-800">Leaderboard</h2>
                <p className="text-xs text-slate-500">{entries.length} participants</p>
              </div>
            </div>
            <ConnectionStatus connected={connected} />
          </div>

          <div className="p-4">
            {entries.length === 0 ? (
              <div className="py-16 text-center">
                <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-slate-100 flex items-center justify-center">
                  <svg
                    className="w-8 h-8 text-slate-400"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={1.5}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                  </svg>
                </div>
                <p className="text-slate-500 font-medium">Waiting for updates...</p>
                <p className="text-slate-400 text-sm mt-1">Scores will appear here in real-time</p>
              </div>
            ) : (
              <Leaderboard entries={entries} />
            )}
          </div>
        </div>

        <div className="space-y-4">
          <ScoreSubmitForm />

          <div className="bg-gradient-to-br from-indigo-600 to-purple-700 rounded-2xl p-5 text-white">
            <h3 className="font-bold text-lg mb-2">LiveGrid</h3>
            <p className="text-indigo-100 text-sm leading-relaxed">
              Real-time distributed scoreboard powered by WebSockets, Kafka, and Redis.
            </p>
            <div className="mt-4 pt-4 border-t border-indigo-500/30">
              <div className="flex items-center gap-2 text-xs text-indigo-200">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                <span>System operational</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
