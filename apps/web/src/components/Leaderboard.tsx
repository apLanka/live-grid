import { useEffect, useMemo, useRef, useState } from 'react';
import type { LeaderboardEntry } from '../types/leaderboard';
import { LeaderboardRow } from './LeaderboardRow';

type Props = {
  entries: LeaderboardEntry[];
};

export function Leaderboard({ entries }: Props) {
  const prevRanksRef = useRef<Map<string, number>>(new Map());
  const [rankChanged, setRankChanged] = useState<Set<string>>(new Set());

  const sortedEntries = useMemo(() => {
    // Server sends ranked list; keep stable anyway.
    return [...entries].sort((a, b) => a.rank - b.rank);
  }, [entries]);

  useEffect(() => {
    const prev = prevRanksRef.current;
    const changed = new Set<string>();

    for (const e of sortedEntries) {
      const prevRank = prev.get(e.userId);
      if (prevRank != null && prevRank !== e.rank) changed.add(e.userId);
    }

    setRankChanged(changed);

    const next = new Map<string, number>();
    for (const e of sortedEntries) next.set(e.userId, e.rank);
    prevRanksRef.current = next;
  }, [sortedEntries]);

  return (
    <div>
      {sortedEntries.map((entry) => (
        <LeaderboardRow
          key={entry.userId}
          entry={entry}
          isRankChanged={rankChanged.has(entry.userId)}
        />
      ))}
    </div>
  );
}
