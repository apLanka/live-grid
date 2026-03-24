import type { LeaderboardEntry } from '../types/leaderboard';

type Props = {
  entry: LeaderboardEntry;
  isRankChanged: boolean;
};

function getRankBadge(rank: number) {
  if (rank === 1) {
    return (
      <div className="relative">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-400 via-yellow-500 to-amber-600 flex items-center justify-center shadow-lg shadow-amber-500/30">
          <span className="text-sm font-bold text-white">1</span>
        </div>
        <div className="absolute -top-1 -right-1 w-4 h-4 bg-amber-400 rounded-full flex items-center justify-center">
          <svg className="w-2.5 h-2.5 text-white" fill="currentColor" viewBox="0 0 20 20">
            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
          </svg>
        </div>
      </div>
    );
  }
  if (rank === 2) {
    return (
      <div className="relative">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-slate-300 via-slate-400 to-slate-500 flex items-center justify-center shadow-lg shadow-slate-400/30">
          <span className="text-sm font-bold text-white">2</span>
        </div>
      </div>
    );
  }
  if (rank === 3) {
    return (
      <div className="relative">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-orange-400 via-orange-500 to-amber-600 flex items-center justify-center shadow-lg shadow-orange-500/30">
          <span className="text-sm font-bold text-white">3</span>
        </div>
      </div>
    );
  }
  return (
    <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center">
      <span className="text-sm font-semibold text-slate-500">#{rank}</span>
    </div>
  );
}

export function LeaderboardRow({ entry, isRankChanged }: Props) {
  const isTopThree = entry.rank <= 3;

  return (
    <div
      className={`group flex items-center gap-4 px-4 py-3 rounded-2xl transition-all duration-300 ${
        isRankChanged
          ? 'bg-blue-50 border border-blue-200 shadow-sm animate-slide-in'
          : isTopThree
            ? 'bg-gradient-to-r from-amber-50/50 to-transparent border border-transparent hover:border-amber-200/50'
            : 'hover:bg-slate-50 border border-transparent'
      }`}
      data-userid={entry.userId}
    >
      <div className="flex-shrink-0">{getRankBadge(entry.rank)}</div>

      <div className="flex-1 min-w-0">
        <div className={`font-semibold ${isTopThree ? 'text-slate-800' : 'text-slate-700'}`}>
          {entry.username ?? entry.userId}
        </div>
        <div className="text-xs text-slate-400 truncate">{entry.userId}</div>
      </div>

      <div className="flex-shrink-0 text-right">
        <div
          className={`font-bold text-lg ${isTopThree ? 'text-slate-800' : 'text-slate-700'} tabular-nums`}
        >
          {entry.score.toLocaleString()}
        </div>
        <div className="text-xs text-slate-400">pts</div>
      </div>

      {isRankChanged && (
        <div className="flex-shrink-0">
          <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-blue-100 text-blue-700">
            <svg
              className="w-3 h-3 mr-1"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 15l7-7 7 7" />
            </svg>
            Up
          </span>
        </div>
      )}
    </div>
  );
}
