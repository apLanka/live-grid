import type { LeaderboardEntry } from '../types/leaderboard';

type Props = {
  entry: LeaderboardEntry;
  isRankChanged: boolean;
};

function getRankBadge(rank: number) {
  if (rank === 1) {
    return (
      <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-yellow-400 to-amber-500 flex items-center justify-center shadow-lg shadow-amber-500/30">
        <span className="text-sm font-bold text-white">1</span>
      </div>
    );
  }
  if (rank === 2) {
    return (
      <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-slate-300 to-slate-400 flex items-center justify-center shadow-lg shadow-slate-400/30">
        <span className="text-sm font-bold text-white">2</span>
      </div>
    );
  }
  if (rank === 3) {
    return (
      <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-orange-400 to-amber-600 flex items-center justify-center shadow-lg shadow-orange-500/30">
        <span className="text-sm font-bold text-white">3</span>
      </div>
    );
  }
  return (
    <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center">
      <span className="text-sm font-bold text-slate-500">#{rank}</span>
    </div>
  );
}

export function LeaderboardRow({ entry, isRankChanged }: Props) {
  return (
    <div
      className={`group flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 ${
        isRankChanged
          ? 'bg-indigo-50 border border-indigo-200 animate-slide-in'
          : 'hover:bg-slate-50 border border-transparent'
      }`}
      data-userid={entry.userId}
    >
      <div className="flex-shrink-0">{getRankBadge(entry.rank)}</div>

      <div className="flex-1 min-w-0">
        <div className="font-semibold text-slate-800 truncate">
          {entry.username ?? entry.userId}
        </div>
        <div className="text-xs text-slate-400 truncate">{entry.userId}</div>
      </div>

      <div className="flex-shrink-0 text-right">
        <div className="font-bold text-slate-800 tabular-nums">{entry.score.toLocaleString()}</div>
        <div className="text-xs text-slate-400">pts</div>
      </div>

      {isRankChanged && (
        <div className="flex-shrink-0">
          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-indigo-100 text-indigo-700">
            ▲
          </span>
        </div>
      )}
    </div>
  );
}
