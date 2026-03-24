type Props = {
  connected: boolean;
};

export function ConnectionStatus({ connected }: Props) {
  return (
    <div
      className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${
        connected
          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
          : 'bg-red-50 text-red-700 border border-red-200'
      }`}
      aria-live="polite"
    >
      <span
        className={`w-2.5 h-2.5 rounded-full ${
          connected ? 'bg-emerald-500 animate-pulse-slow' : 'bg-red-500'
        }`}
      />
      <span>{connected ? 'Connected' : 'Disconnected'}</span>
    </div>
  );
}
