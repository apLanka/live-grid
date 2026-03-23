import { useMemo, useState } from 'react';
import { useLeaderboard } from '../hooks/useLeaderboard';
import { Leaderboard } from '../components/Leaderboard';
import { ConnectionStatus } from '../components/ConnectionStatus';

function ScoreSubmitForm() {
  const [userId, setUserId] = useState('usr_dev_001');
  const [username, setUsername] = useState('DevPlayer');
  const [score, setScore] = useState(100);
  const [status, setStatus] = useState<string | null>(null);

  const payload = useMemo(
    () => ({
      userId,
      username,
      score: Number(score),
    }),
    [userId, username, score],
  );

  const submit = async () => {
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
        return;
      }
      setStatus(`Queued: ${json?.eventId ?? 'ok'}`);
    } catch {
      setStatus('Network error');
    }
  };

  return (
    <div style={{ border: '1px solid rgba(0,0,0,0.08)', borderRadius: 16, padding: 14 }}>
      <div style={{ fontWeight: 800, marginBottom: 10 }}>Dev score submit</div>
      <div
        style={{ display: 'grid', gridTemplateColumns: '120px 1fr', gap: 10, alignItems: 'center' }}
      >
        <label>User ID</label>
        <input value={userId} onChange={(e) => setUserId(e.target.value)} />

        <label>Username</label>
        <input value={username} onChange={(e) => setUsername(e.target.value)} />

        <label>Score</label>
        <input
          type="number"
          value={score}
          onChange={(e) => setScore(Number(e.target.value))}
          min={0}
        />
      </div>
      <div style={{ marginTop: 12, display: 'flex', gap: 10, alignItems: 'center' }}>
        <button onClick={submit} style={{ padding: '8px 12px' }}>
          Submit
        </button>
        {status ? <span style={{ fontSize: 14 }}>{status}</span> : null}
      </div>
    </div>
  );
}

export function Home() {
  const { connected, entries } = useLeaderboard();

  return (
    <div style={{ maxWidth: 720, margin: '20px auto', padding: '0 12px' }}>
      <div
        style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}
      >
        <div>
          <div style={{ fontSize: 28, fontWeight: 900 }}>LiveGrid</div>
          <div style={{ marginTop: 4, color: 'rgba(0,0,0,0.62)' }}>
            Distributed Live Scoreboard Engine
          </div>
        </div>
        <ConnectionStatus connected={connected} />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: 16, marginTop: 18 }}>
        <div style={{ border: '1px solid rgba(0,0,0,0.08)', borderRadius: 16, padding: 14 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
            <div style={{ fontWeight: 900, marginBottom: 6 }}>Leaderboard</div>
            <div style={{ fontSize: 13, color: 'rgba(0,0,0,0.5)' }}>{entries.length} rows</div>
          </div>

          {entries.length === 0 ? (
            <div style={{ padding: '10px 0', color: 'rgba(0,0,0,0.6)' }}>
              Waiting for updates...
            </div>
          ) : (
            <Leaderboard entries={entries} />
          )}
        </div>

        <ScoreSubmitForm />
      </div>
    </div>
  );
}
