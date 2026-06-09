import { useState } from 'react';
import { useStore } from '../data/store';
import { ScreenHeader, ShiftTypeBadge, Eyebrow } from '../components/ui';
import { fmtK, fmtDate, fmtTime } from '../utils/fmt';
import { EMPLOYER_TYPES } from '../utils/calc';
import { IconPlus, IconTrash, IconCheck, IconEdit } from '../icons';

export default function ShiftsScreen({ onNav, onAddShift, onEditShift }) {
  const { shifts, deleteShift, updateShift, settings, setBalance } = useStore();
  const [filter, setFilter] = useState('all');

  const taxRate      = settings.taxRate      ?? 0.20;
  const bankConnected = settings.bank_connected || false;

  const filtered = filter === 'all' ? shifts : shifts.filter(s => s.type === filter);
  const upcoming = filtered.filter(s => s.status === 'booked');
  const paid     = filtered.filter(s => s.status === 'paid');

  const upcomingNet = upcoming.reduce((s, x) => s + x.hours * x.rate, 0) * (1 - taxRate);
  const paidTotal   = paid.reduce((s, x) => s + (x.net ?? x.hours * x.rate * (1 - taxRate)), 0);

  // actualAmount is supplied when manual mode confirms the paid amount
  const handleMarkPaid = async (shift, actualAmount) => {
    const net = actualAmount ?? parseFloat((shift.hours * shift.rate * (1 - taxRate)).toFixed(2));
    await updateShift(shift.id, { status: 'paid', net });
    // In manual mode the deposit won't come through Plaid — add it to balance directly
    if (!bankConnected && actualAmount != null) {
      await setBalance((settings.balance || 0) + actualAmount);
    }
  };

  return (
    <div className="mm-scroll mm-safe-top mm-fade-up" style={{ paddingBottom: 20 }}>
      <ScreenHeader
        title="Shifts"
        subtitle="Work & income"
        right={
          <button onClick={onAddShift} style={{ width: 36, height: 36, borderRadius: 999, background: 'var(--mm-acid)', color: 'var(--mm-acid-ink)', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <IconPlus size={18} />
          </button>
        }
      />

      {/* Totals */}
      <div style={{ padding: '0 20px 16px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
        <div className="mm-card" style={{ padding: 14 }}>
          <Eyebrow>Booked · net est.</Eyebrow>
          <div className="mm-tnum" style={{ fontSize: 22, fontWeight: 600, marginTop: 6 }}>{fmtK(upcomingNet)}</div>
          <div style={{ fontSize: 10.5, color: 'var(--mm-ink-3)', marginTop: 2 }}>
            {upcoming.length} shift{upcoming.length !== 1 ? 's' : ''} · {upcoming.reduce((s, x) => s + x.hours, 0)}h
          </div>
        </div>
        <div className="mm-card" style={{ padding: 14 }}>
          <Eyebrow>Paid · last 30d</Eyebrow>
          <div className="mm-tnum" style={{ fontSize: 22, fontWeight: 600, marginTop: 6, color: 'var(--mm-pos)' }}>{fmtK(paidTotal)}</div>
          <div style={{ fontSize: 10.5, color: 'var(--mm-ink-3)', marginTop: 2 }}>{paid.length} shift{paid.length !== 1 ? 's' : ''}</div>
        </div>
      </div>

      {/* Filter */}
      <div style={{ padding: '0 20px 16px', display: 'flex', gap: 8 }}>
        {['all', 'security', 'medical'].map(f => (
          <button key={f} onClick={() => setFilter(f)} style={{ padding: '6px 16px', borderRadius: 999, fontSize: 12, fontWeight: 600, cursor: 'pointer', fontFamily: 'var(--mm-sans)', background: filter === f ? 'var(--mm-acid)' : 'var(--mm-surface-2)', color: filter === f ? 'var(--mm-acid-ink)' : 'var(--mm-ink-2)', border: filter === f ? 'none' : '1px solid var(--mm-line)' }}>
            {f === 'all' ? 'All' : EMPLOYER_TYPES[f]?.label}
          </button>
        ))}
      </div>

      {/* Upcoming */}
      {upcoming.length > 0 && (
        <div style={{ padding: '0 20px 20px' }}>
          <Eyebrow style={{ marginBottom: 10 }}>Upcoming</Eyebrow>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {upcoming.map(s => (
              <ShiftCard
                key={s.id}
                shift={s}
                taxRate={taxRate}
                bankConnected={bankConnected}
                onMarkPaid={(amount) => handleMarkPaid(s, amount)}
                onDelete={() => deleteShift(s.id)}
                onEdit={() => onEditShift(s)}
              />
            ))}
          </div>
        </div>
      )}

      {/* Paid history */}
      {paid.length > 0 && (
        <div style={{ padding: '0 20px 40px' }}>
          <Eyebrow style={{ marginBottom: 10 }}>Paid history</Eyebrow>
          <div style={{ background: 'var(--mm-surface)', border: '1px solid var(--mm-line)', borderRadius: 'var(--mm-r-lg)', overflow: 'hidden' }}>
            {paid.map((s, i) => (
              <ShiftRow key={s.id} shift={s} taxRate={taxRate} isLast={i === paid.length - 1} onDelete={() => deleteShift(s.id)} onEdit={() => onEditShift(s)} />
            ))}
          </div>
        </div>
      )}

      {shifts.length === 0 && (
        <div style={{ padding: '60px 20px', textAlign: 'center', color: 'var(--mm-ink-3)' }}>
          <div style={{ fontSize: 14, marginBottom: 8 }}>No shifts yet</div>
          <div style={{ fontSize: 12 }}>Tap + to log your first shift</div>
        </div>
      )}
    </div>
  );
}

// ── Upcoming shift card ───────────────────────────────────────
const ShiftCard = ({ shift, taxRate, bankConnected, onMarkPaid, onDelete, onEdit }) => {
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [pendingPaid,   setPendingPaid]   = useState(false);
  const [paidInput,     setPaidInput]     = useState('');

  const t     = EMPLOYER_TYPES[shift.type] || EMPLOYER_TYPES.security;
  const gross = shift.hours * shift.rate;
  const estNet = parseFloat((gross * (1 - taxRate)).toFixed(2));

  const openMarkPaid = () => {
    if (bankConnected) {
      // Plaid will handle the balance — just record it
      onMarkPaid(null);
    } else {
      setPaidInput(String(estNet));
      setPendingPaid(true);
    }
  };

  const confirmPaid = () => {
    const v = parseFloat(paidInput);
    if (!isNaN(v) && v >= 0) {
      onMarkPaid(v);
      setPendingPaid(false);
    }
  };

  return (
    <div style={{ background: 'var(--mm-surface)', border: '1px solid var(--mm-line)', borderRadius: 'var(--mm-r-md)', padding: 14, display: 'flex', gap: 12, alignItems: 'flex-start' }}>
      <ShiftTypeBadge type={shift.type} size={36} />
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
          <div style={{ minWidth: 0 }}>
            <div style={{ fontSize: 14, fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{shift.employer}</div>
            {shift.role && <div style={{ fontSize: 11, color: 'var(--mm-ink-3)', marginTop: 2 }}>{shift.role}</div>}
          </div>
          <div style={{ textAlign: 'right', flexShrink: 0 }}>
            <div className="mm-tnum" style={{ fontSize: 15, fontWeight: 600 }}>{fmtK(gross)}</div>
            <div style={{ fontSize: 10, color: 'var(--mm-ink-3)', marginTop: 1 }}>≈ {fmtK(estNet)} net</div>
          </div>
        </div>

        <div style={{ marginTop: 10, display: 'flex', flexWrap: 'wrap', gap: '4px 12px', fontSize: 11, color: 'var(--mm-ink-3)' }}>
          <span>{fmtDate(shift.date)}</span>
          <span>{fmtTime(shift.start)} – {fmtTime(shift.end)}</span>
          <span>{shift.hours}h · ${shift.rate}/h</span>
        </div>

        {/* Inline paid amount input — manual mode only */}
        {pendingPaid ? (
          <div style={{ marginTop: 12, display: 'flex', gap: 8, alignItems: 'center' }}>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 11, color: 'var(--mm-ink-3)', marginBottom: 5 }}>
                Actual deposit amount — adds to your balance
              </div>
              <div style={{ position: 'relative' }}>
                <span style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--mm-ink-3)', fontSize: 14 }}>$</span>
                <input
                  style={{ width: '100%', background: 'var(--mm-surface-2)', border: '1px solid var(--mm-acid)', borderRadius: 8, color: 'var(--mm-ink)', fontSize: 14, padding: '8px 10px 8px 24px', fontFamily: 'var(--mm-mono)', outline: 'none', boxSizing: 'border-box' }}
                  type="number" inputMode="decimal"
                  value={paidInput}
                  onChange={e => setPaidInput(e.target.value)}
                  onKeyDown={e => { if (e.key === 'Enter') confirmPaid(); if (e.key === 'Escape') setPendingPaid(false); }}
                  autoFocus
                />
              </div>
            </div>
            <div style={{ display: 'flex', gap: 6, flexShrink: 0, alignSelf: 'flex-end' }}>
              <button onClick={confirmPaid} style={{ width: 34, height: 34, borderRadius: 8, background: 'var(--mm-acid)', color: 'var(--mm-acid-ink)', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <IconCheck size={16} />
              </button>
              <button onClick={() => setPendingPaid(false)} style={{ width: 34, height: 34, borderRadius: 8, background: 'var(--mm-surface-2)', border: '1px solid var(--mm-line)', color: 'var(--mm-ink-3)', cursor: 'pointer', fontSize: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'var(--mm-sans)' }}>×</button>
            </div>
          </div>
        ) : (
          <div style={{ marginTop: 12, display: 'flex', gap: 8, alignItems: 'center' }}>
            <button onClick={openMarkPaid} style={{ display: 'flex', alignItems: 'center', gap: 5, padding: '7px 12px', borderRadius: 999, background: 'rgba(107,224,135,0.12)', border: '1px solid rgba(107,224,135,0.25)', color: 'var(--mm-pos)', fontSize: 11, fontWeight: 600, cursor: 'pointer', fontFamily: 'var(--mm-sans)' }}>
              <IconCheck size={13} /> Mark paid
            </button>
            <button onClick={onEdit} style={{ display: 'flex', alignItems: 'center', gap: 5, padding: '7px 10px', borderRadius: 999, background: 'var(--mm-surface-2)', border: '1px solid var(--mm-line)', color: 'var(--mm-ink-3)', fontSize: 11, cursor: 'pointer', fontFamily: 'var(--mm-sans)' }}>
              <IconEdit size={13} />
            </button>
            {confirmDelete ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginLeft: 'auto' }}>
                <span style={{ fontSize: 11, color: 'var(--mm-ink-3)' }}>Delete?</span>
                <button onClick={onDelete} style={{ padding: '6px 10px', borderRadius: 999, background: 'rgba(255,107,92,0.15)', border: '1px solid rgba(255,107,92,0.3)', color: 'var(--mm-neg)', fontSize: 11, fontWeight: 600, cursor: 'pointer', fontFamily: 'var(--mm-sans)' }}>Yes</button>
                <button onClick={() => setConfirmDelete(false)} style={{ padding: '6px 10px', borderRadius: 999, background: 'var(--mm-surface-2)', border: '1px solid var(--mm-line)', color: 'var(--mm-ink-3)', fontSize: 11, cursor: 'pointer', fontFamily: 'var(--mm-sans)' }}>No</button>
              </div>
            ) : (
              <button onClick={() => setConfirmDelete(true)} style={{ marginLeft: 'auto', background: 'none', border: 'none', color: 'var(--mm-ink-4)', cursor: 'pointer', padding: 4 }}>
                <IconTrash size={15} />
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

// ── Paid shift row (history) ──────────────────────────────────
const ShiftRow = ({ shift, taxRate, isLast, onDelete, onEdit }) => {
  const [confirmDelete, setConfirmDelete] = useState(false);
  const net = shift.net ?? shift.hours * shift.rate * (1 - taxRate);
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 14px', borderBottom: isLast ? 'none' : '1px solid var(--mm-line)' }}>
      <ShiftTypeBadge type={shift.type} size={28} />
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 13, fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{shift.employer}</div>
        <div style={{ fontSize: 11, color: 'var(--mm-ink-3)', marginTop: 1 }}>{fmtDate(shift.date)} · {shift.hours}h · ${shift.rate}/h</div>
      </div>
      <div className="mm-tnum" style={{ fontSize: 13, fontWeight: 600, color: 'var(--mm-pos)', flexShrink: 0 }}>{fmtK(net)}</div>
      <button onClick={onEdit} style={{ background: 'none', border: 'none', color: 'var(--mm-ink-4)', cursor: 'pointer', padding: 4, flexShrink: 0 }}>
        <IconEdit size={14} />
      </button>
      {confirmDelete ? (
        <div style={{ display: 'flex', gap: 4 }}>
          <button onClick={onDelete} style={{ padding: '4px 8px', borderRadius: 6, background: 'rgba(255,107,92,0.15)', border: 'none', color: 'var(--mm-neg)', fontSize: 11, fontWeight: 600, cursor: 'pointer', fontFamily: 'var(--mm-sans)' }}>Yes</button>
          <button onClick={() => setConfirmDelete(false)} style={{ padding: '4px 8px', borderRadius: 6, background: 'var(--mm-surface-2)', border: 'none', color: 'var(--mm-ink-3)', fontSize: 11, cursor: 'pointer', fontFamily: 'var(--mm-sans)' }}>No</button>
        </div>
      ) : (
        <button onClick={() => setConfirmDelete(true)} style={{ background: 'none', border: 'none', color: 'var(--mm-ink-4)', cursor: 'pointer', padding: 4, flexShrink: 0 }}>
          <IconTrash size={14} />
        </button>
      )}
    </div>
  );
};
