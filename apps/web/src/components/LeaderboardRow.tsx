import type { LeaderboardEntry } from '../types/leaderboard';

type Props = {
  entry: LeaderboardEntry;
  isRankChanged: boolean;
};

export function LeaderboardRow({ entry, isRankChanged }: Props) {
  return (
    <div
      className="row"
      style={{
        display: 'grid',
        gridTemplateColumns: '56px 1fr 120px',
        alignItems: 'center',
        padding: '10px 12px',
        borderRadius: 12,
        marginBottom: 8,
        border: '1px solid rgba(0,0,0,0.08)',
        background: isRankChanged ? 'rgba(59,130,246,0.12)' : 'transparent',
        transform: isRankChanged ? 'translateX(6px)' : 'translateX(0px)',
        transition: 'transform 240ms ease, background 240ms ease',
      }}
      data-userid={entry.userId}
    >
      <div style={{ fontVariantNumeric: 'tabular-nums', fontWeight: 700 }}>#{entry.rank}</div>
      <div
        style={{
          fontWeight: 600,
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap',
        }}
      >
        {entry.username ?? entry.userId}
      </div>
      <div style={{ textAlign: 'right', fontVariantNumeric: 'tabular-nums' }}>{entry.score}</div>
    </div>
  );
}
