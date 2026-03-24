type Props = {
  rank: number;
  username: string;
  badge: string;
  score: number;
  avatarUrl: string;
  rankStyle: string;
  isNew?: boolean;
  isHighlighted?: boolean;
};

export function LeaderboardRow({
  rank,
  username,
  badge,
  score,
  avatarUrl,
  rankStyle,
  isNew = false,
  isHighlighted = false,
}: Props) {
  return (
    <tr
      className={`group hover:bg-surface-container-low/30 transition-colors ${isHighlighted ? 'bg-primary/5' : ''}`}
    >
      <td className="px-8 py-5">
        <div
          className={`h-10 w-10 flex items-center justify-center rounded-xl font-black shadow-sm ${rankStyle}`}
        >
          {rank}
        </div>
      </td>
      <td className="px-6 py-5">
        <div className="flex items-center gap-4">
          <img
            className="h-10 w-10 rounded-full bg-surface-container-high"
            alt={username}
            src={avatarUrl}
          />
          <div>
            <div className="flex items-center gap-2">
              <p className="font-bold text-on-surface font-headline">{username}</p>
              {isNew && (
                <span className="bg-primary text-[8px] text-white px-1.5 py-0.5 rounded font-bold uppercase tracking-wider">
                  New
                </span>
              )}
            </div>
            <p className="text-xs text-on-surface-variant font-body">{badge}</p>
          </div>
        </div>
      </td>
      <td className="px-6 py-5 text-right">
        <span
          className={`text-2xl font-black font-headline tracking-tighter ${isNew ? 'text-primary' : 'text-on-surface'}`}
        >
          {score.toLocaleString()}
        </span>
      </td>
    </tr>
  );
}
