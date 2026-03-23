type Props = {
  connected: boolean;
};

export function ConnectionStatus({ connected }: Props) {
  return (
    <div
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 8,
        padding: '6px 10px',
        borderRadius: 999,
        border: '1px solid rgba(0,0,0,0.12)',
        background: connected ? 'rgba(0,200,0,0.08)' : 'rgba(200,0,0,0.08)',
      }}
      aria-live="polite"
    >
      <span
        style={{
          width: 10,
          height: 10,
          borderRadius: '50%',
          background: connected ? '#16a34a' : '#dc2626',
          display: 'inline-block',
        }}
      />
      <span style={{ fontSize: 14 }}>{connected ? 'Connected' : 'Disconnected'}</span>
    </div>
  );
}
