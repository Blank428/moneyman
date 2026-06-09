import { IconShifts, IconSpending } from '../icons';

export default function FabSheet({ onAddShift, onAddTransaction, onClose }) {
  return (
    <>
      {/* Backdrop */}
      <div
        onClick={onClose}
        style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)',
          backdropFilter: 'blur(4px)', zIndex: 40,
          animation: 'mm-fade-in 0.15s ease both',
        }}
      />

      {/* Sheet */}
      <div
        className="mm-sheet"
        style={{
          position: 'fixed', bottom: 0, left: 0, right: 0,
          background: 'var(--mm-surface)', borderTop: '1px solid var(--mm-line)',
          borderRadius: '24px 24px 0 0', padding: '20px 20px max(32px, env(safe-area-inset-bottom))',
          zIndex: 50, display: 'flex', flexDirection: 'column', gap: 12,
        }}
      >
        {/* Handle */}
        <div style={{ width: 36, height: 4, borderRadius: 2, background: 'var(--mm-line-2)', margin: '0 auto 8px' }} />

        <FabOption
          icon={<IconShifts size={22} />}
          label="Log shift"
          sub="Add an upcoming or past shift"
          color="var(--mm-acid)"
          onClick={onAddShift}
        />
        <FabOption
          icon={<IconSpending size={22} />}
          label="Log transaction"
          sub="Record a payment or income"
          color="#7BA7FF"
          onClick={onAddTransaction}
        />
      </div>
    </>
  );
}

const FabOption = ({ icon, label, sub, color, onClick }) => (
  <button
    onClick={onClick}
    style={{
      display: 'flex', alignItems: 'center', gap: 16,
      padding: '14px 16px', borderRadius: 'var(--mm-r-lg)',
      background: 'var(--mm-surface-2)', border: '1px solid var(--mm-line)',
      cursor: 'pointer', fontFamily: 'var(--mm-sans)', textAlign: 'left',
      transition: 'background 0.12s',
    }}
  >
    <div style={{
      width: 46, height: 46, borderRadius: 14, flexShrink: 0,
      background: color + '1A', color,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
    }}>
      {icon}
    </div>
    <div>
      <div style={{ fontSize: 15, fontWeight: 600, color: 'var(--mm-ink)' }}>{label}</div>
      <div style={{ fontSize: 12, color: 'var(--mm-ink-3)', marginTop: 2 }}>{sub}</div>
    </div>
  </button>
);
