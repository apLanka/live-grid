import { LeaderboardRow } from './LeaderboardRow';
import type { LeaderboardEntry } from '../types/leaderboard';

type Props = {
  entries: LeaderboardEntry[];
};

const badgeLabels = [
  'Verified Master',
  'Pro Circuit',
  'Elite Runner',
  'Rising Talent',
  'Rising Talent',
];

function getAvatarUrl(userId: string, username: string | null): string {
  const seed = username || userId;
  return `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(seed)}&backgroundColor=b6e3f4,c0aede,d1d4f9,ffd5dc,ffdfbf`;
}

function getRankStyle(rank: number): string {
  if (rank === 1) return 'bg-[var(--tertiary-container)] text-[var(--on-tertiary-fixed)]';
  if (rank === 2) return 'bg-[var(--secondary-fixed-dim)] text-[var(--on-secondary-fixed)]';
  if (rank === 3) return 'bg-[var(--outline-variant)]/40 text-on-surface';
  return 'font-bold text-on-surface-variant';
}

export function Leaderboard({ entries }: Props) {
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

  const displayData = entries.map((e, i) => ({
    rank: e.rank,
    username: e.username || `User_${e.userId}`,
    badge: badgeLabels[i] ?? 'Rising Talent',
    score: e.score,
    avatarUrl: getAvatarUrl(e.userId, e.username),
    isNew: false,
  }));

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
            <LeaderboardRow
              key={entry.rank}
              rank={entry.rank}
              username={entry.username}
              badge={entry.badge}
              score={entry.score}
              avatarUrl={entry.avatarUrl}
              rankStyle={getRankStyle(entry.rank)}
              isNew={entry.isNew}
              isHighlighted={false}
            />
          ))}
        </tbody>
      </table>
      <div className="p-4 bg-surface-container-low/30 text-center">
        <button className="text-xs font-bold uppercase tracking-widest text-primary hover:underline font-label">
          View All Participants ({entries.length.toLocaleString()})
        </button>
      </div>
    </div>
  );
}
