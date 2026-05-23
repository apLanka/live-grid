import { useState } from 'react';

export function ScoreSimulator() {
  const [isSimulating, setIsSimulating] = useState(false);
  const [count, setCount] = useState(100);
  const [duration, setDuration] = useState(10);

  const simulate = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSimulating(true);
    try {
      await fetch('/api/leaderboard/simulate', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ count, durationSeconds: duration }),
      });
      
      // Keep button disabled for the duration of the simulation
      setTimeout(() => {
        setIsSimulating(false);
      }, duration * 1000);
    } catch (error) {
      console.error('Failed to start simulation:', error);
      setIsSimulating(false);
    }
  };

  return (
    <div className="bg-surface-container-lowest rounded-xl p-8 ambient-shadow ghost-border mt-6">
      <h2 className="text-xl font-bold font-headline mb-6 flex items-center gap-2">
        <span className="material-symbols-outlined text-primary" data-icon="electric_bolt">
          electric_bolt
        </span>
        Simulator Mode
      </h2>
      <form className="space-y-5" onSubmit={simulate}>
        <div className="space-y-2">
          <label className="block text-xs font-bold uppercase tracking-wider text-on-surface-variant font-label">
            Number of Events
          </label>
          <input
            value={count}
            onChange={(e) => setCount(Number(e.target.value))}
            className="w-full bg-surface-container-low border-outline-variant/20 rounded-xl px-4 py-3 focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all font-body text-sm"
            type="number"
            min="1"
            max="1000"
          />
        </div>
        <div className="space-y-2">
          <label className="block text-xs font-bold uppercase tracking-wider text-on-surface-variant font-label">
            Duration (Seconds)
          </label>
          <input
            value={duration}
            onChange={(e) => setDuration(Number(e.target.value))}
            className="w-full bg-surface-container-low border-outline-variant/20 rounded-xl px-4 py-3 focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all font-body text-sm"
            type="number"
            min="1"
            max="60"
          />
        </div>
        <button
          disabled={isSimulating}
          className="w-full bg-surface-container-high hover:bg-surface-container-highest text-on-surface font-bold py-4 rounded-xl border border-outline-variant/30 flex items-center justify-center gap-2 active:scale-95 transition-transform disabled:opacity-70 disabled:cursor-not-allowed"
          type="submit"
        >
          {isSimulating ? (
            <>
              <span className="material-symbols-outlined text-sm animate-spin text-primary" data-icon="sync">
                sync
              </span>
              Simulating...
            </>
          ) : (
            <>
              <span className="material-symbols-outlined text-sm text-primary" data-icon="play_arrow">
                play_arrow
              </span>
              Run Simulation
            </>
          )}
        </button>
      </form>
    </div>
  );
}
