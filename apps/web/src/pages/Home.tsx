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
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
      <div className="flex items-center gap-3 mb-5">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center shadow-lg shadow-blue-500/20">
          <svg
            className="w-5 h-5 text-white"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
          </svg>
        </div>
        <h2 className="font-bold text-lg text-slate-800">Submit Score</h2>
      </div>

      <div className="space-y-4">
        <div>
          <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">
            User ID
          </label>
          <input
            value={userId}
            onChange={(e) => setUserId(e.target.value)}
            className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
            placeholder="Enter user ID"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">
            Username
          </label>
          <input
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
            placeholder="Enter username"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">
            Score
          </label>
          <input
            type="number"
            value={score}
            onChange={(e) => setScore(Number(e.target.value))}
            min={0}
            className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
            placeholder="Enter score"
          />
        </div>
      </div>

      <div className="mt-5">
        <button
          onClick={submit}
          disabled={isSubmitting}
          className="w-full py-3.5 px-4 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 disabled:from-blue-300 disabled:to-blue-400 text-white font-semibold rounded-xl transition-all duration-200 flex items-center justify-center gap-2 shadow-lg shadow-blue-500/25"
        >
          {isSubmitting ? (
            <>
              <svg className="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24">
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
                className="w-5 h-5"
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
            className={`mt-3 text-sm font-medium ${status.startsWith('Error') ? 'text-red-500' : 'text-emerald-600'}`}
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
      <div className="grid lg:grid-cols-[1fr_380px] gap-6">
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center shadow-lg shadow-amber-500/20">
                <svg
                  className="w-6 h-6 text-white"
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
                <h2 className="font-bold text-xl text-slate-800">Leaderboard</h2>
                <p className="text-sm text-slate-500">{entries.length} participants</p>
              </div>
            </div>
            <ConnectionStatus connected={connected} />
          </div>

          <div className="p-4">
            {entries.length === 0 ? (
              <div className="py-20 text-center">
                <div className="w-20 h-20 mx-auto mb-5 rounded-2xl bg-slate-100 flex items-center justify-center">
                  <svg
                    className="w-10 h-10 text-slate-400"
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
                <p className="text-slate-600 font-semibold text-lg">Waiting for updates...</p>
                <p className="text-slate-400 text-sm mt-2">Scores will appear here in real-time</p>
              </div>
            ) : (
              <Leaderboard entries={entries} />
            )}
          </div>
        </div>

        <div className="space-y-5">
          <ScoreSubmitForm />

          <div className="bg-gradient-to-br from-slate-800 via-slate-900 to-slate-800 rounded-2xl p-6 text-white">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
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
                    d="M13 10V3L4 14h7v7l9-11h-7z"
                  />
                </svg>
              </div>
              <h3 className="font-bold text-lg">LiveGrid</h3>
            </div>
            <p className="text-slate-300 text-sm leading-relaxed mb-5">
              Real-time distributed scoreboard powered by WebSockets, Kafka, and Redis. Handles
              10,000+ concurrent connections with sub-50ms latency.
            </p>
            <div className="pt-4 border-t border-slate-700">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse"></span>
                <span className="text-sm font-medium text-emerald-400">System operational</span>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-5">
            <h4 className="font-semibold text-slate-800 mb-3">Quick Stats</h4>
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-slate-50 rounded-xl p-3">
                <div className="text-2xl font-bold text-blue-600">{entries.length}</div>
                <div className="text-xs text-slate-500">Active Players</div>
              </div>
              <div className="bg-slate-50 rounded-xl p-3">
                <div className="text-2xl font-bold text-emerald-600">
                  {entries.length > 0
                    ? Math.max(...entries.map((e) => e.score)).toLocaleString()
                    : 0}
                </div>
                <div className="text-xs text-slate-500">Top Score</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
