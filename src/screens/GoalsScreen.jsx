import { useState } from 'react';
import { useStore } from '../data/store';
import { ScreenHeader, BigNumber, Eyebrow } from '../components/ui';
import { fmtK, fmtDateShort } from '../utils/fmt';
import { ICON_MAP, IconPlus, IconTrash, IconEdit, IconCheck } from '../icons';

export default function GoalsScreen({ onNav, onAddGoal }) {
  const { goals, addToGoal, updateGoal, deleteGoal } = useStore();
  const totalCurrent = goals.reduce((s, g) => s + g.current, 0);
  const totalTarget  = goals.reduce((s, g) => s + g.target,  0);

  return (
    <div className="mm-scroll mm-safe-top mm-fade-up" style={{ paddingBottom: 40 }}>
      <ScreenHeader
        title="Goals"
        subtitle="Savings tracker"
        right={
          <button onClick={onAddGoal} style={{ width: 36, height: 36, borderRadius: 999, background: 'var(--mm-acid)', color: 'var(--mm-acid-ink)', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <IconPlus size={18} />
          </button>
        }
      />

      {goals.length === 0 ? (
        <div style={{ padding: '60px 20px', textAlign: 'center', color: 'var(--mm-ink-3)' }}>
          <div style={{ fontSize: 14, marginBottom: 8 }}>No goals yet</div>
          <div style={{ fontSize: 12, color: 'var(--mm-ink-4)', marginBottom: 20, lineHeight: 1.6 }}>
            Set a savings target and update your balance whenever you transfer money in. MoneyMan tracks progress — the rest is up to you.
          </div>
          <button onClick={onAddGoal} className="mm-btn mm-btn-acid" style={{ padding: '12px 24px' }}>Add first goal</button>
        </div>
      ) : (
        <>
          {/* Total saved */}
          <div style={{ padding: '0 20px 18px' }}>
            <div style={{ background: 'var(--mm-surface)', border: '1px solid var(--mm-line)', borderRadius: 'var(--mm-r-lg)', padding: 16 }}>
              <Eyebrow>Total saved across goals</Eyebrow>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 10, marginTop: 6 }}>
                <BigNumber value={totalCurrent} cents={false} size="md" />
                <span style={{ fontSize: 12, color: 'var(--mm-ink-3)' }}>/ {fmtK(totalTarget)}</span>
              </div>
              {/* Combined progress bar */}
              <div style={{ display: 'flex', height: 8, borderRadius: 999, overflow: 'hidden', marginTop: 14, background: 'var(--mm-surface-3)' }}>
                {goals.map(g => (
                  <div
                    key={g.id}
                    style={{ flex: Math.max(g.current, 1), background: g.color, borderRight: '2px solid var(--mm-surface)' }}
                  />
                ))}
              </div>
              <div style={{ marginTop: 10, fontSize: 11, color: 'var(--mm-ink-3)' }}>
                {goals.filter(g => g.current >= g.target).length > 0
                  ? `${goals.filter(g => g.current >= g.target).length} goal${goals.filter(g => g.current >= g.target).length !== 1 ? 's' : ''} reached ✓`
                  : `${goals.length} active goal${goals.length !== 1 ? 's' : ''}`
                }
              </div>
            </div>
          </div>

          {/* Goal cards */}
          <div style={{ padding: '0 20px 24px', display: 'flex', flexDirection: 'column', gap: 14 }}>
            {goals.map(g => (
              <GoalCard key={g.id} goal={g} onAdd={addToGoal} onAdjust={updateGoal} onDelete={deleteGoal} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}

// ── Goal card ─────────────────────────────────────────────────
const GoalCard = ({ goal, onAdd, onAdjust, onDelete }) => {
  const [mode,          setMode]          = useState(null); // null | 'add' | 'adjust'
  const [input,         setInput]         = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);

  const pct        = Math.min((goal.current / goal.target) * 100, 100);
  const remaining  = Math.max(goal.target - goal.current, 0);
  const isComplete = goal.current >= goal.target;
  const IconComp   = ICON_MAP[goal.icon];

  const handleAdd = async () => {
    const v = parseFloat(input);
    if (!isNaN(v) && v > 0) await onAdd(goal.id, v);
    setMode(null);
    setInput('');
  };

  const handleAdjust = async () => {
    const v = parseFloat(input);
    if (!isNaN(v) && v >= 0) await onAdjust(goal.id, { current: v });
    setMode(null);
    setInput('');
  };

  const openMode = (m) => { setMode(m); setInput(m === 'adjust' ? String(goal.current) : ''); };

  return (
    <div style={{
      background:    'var(--mm-surface)',
      border:        isComplete ? '1px solid rgba(107,224,135,0.5)' : '1px solid var(--mm-line)',
      borderRadius:  'var(--mm-r-lg)',
      padding:       16,
      position:      'relative',
      overflow:      'hidden',
    }}>
      {/* Ambient glow */}
      <div style={{ position: 'absolute', right: -20, top: -20, width: 120, height: 120, borderRadius: '50%', background: goal.color, opacity: isComplete ? 0.12 : 0.06, filter: 'blur(40px)', pointerEvents: 'none' }} />

      {/* Header row */}
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12, marginBottom: 14, position: 'relative' }}>
        <div style={{ width: 40, height: 40, borderRadius: 12, background: goal.color + '22', color: goal.color, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
          {IconComp && <IconComp size={20} />}
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div style={{ fontSize: 14, fontWeight: 600 }}>{goal.name}</div>
            {isComplete && (
              <span style={{ fontSize: 10, fontWeight: 700, letterSpacing: '0.04em', color: 'var(--mm-pos)', background: 'rgba(107,224,135,0.15)', padding: '2px 7px', borderRadius: 999 }}>Goal reached ✓</span>
            )}
          </div>
          <div style={{ fontSize: 11, color: 'var(--mm-ink-3)', marginTop: 2 }}>
            {goal.deadline && `By ${fmtDateShort(goal.deadline)}`}
            {!isComplete && remaining > 0 && `${goal.deadline ? ' · ' : ''}${fmtK(remaining)} to go`}
          </div>
        </div>
        {/* Delete */}
        <div style={{ display: 'flex', gap: 4, flexShrink: 0 }}>
          {confirmDelete ? (
            <>
              <button onClick={() => { onDelete(goal.id); setConfirmDelete(false); }} style={{ padding: '5px 9px', borderRadius: 8, background: 'rgba(255,107,92,0.15)', border: 'none', color: 'var(--mm-neg)', fontSize: 11, fontWeight: 600, cursor: 'pointer', fontFamily: 'var(--mm-sans)' }}>Delete</button>
              <button onClick={() => setConfirmDelete(false)} style={{ padding: '5px 9px', borderRadius: 8, background: 'var(--mm-surface-2)', border: 'none', color: 'var(--mm-ink-3)', fontSize: 11, cursor: 'pointer', fontFamily: 'var(--mm-sans)' }}>Cancel</button>
            </>
          ) : (
            <button onClick={() => setConfirmDelete(true)} style={{ background: 'none', border: 'none', color: 'var(--mm-ink-4)', cursor: 'pointer', padding: 4 }}>
              <IconTrash size={14} />
            </button>
          )}
        </div>
      </div>

      {/* Amount + progress */}
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 6, marginBottom: 8 }}>
        <span className="mm-tnum" style={{ fontSize: 22, fontWeight: 600, fontFamily: 'var(--mm-display)' }}>{fmtK(goal.current)}</span>
        <span style={{ fontSize: 12, color: 'var(--mm-ink-3)' }}>of {fmtK(goal.target)}</span>
        <span style={{ marginLeft: 'auto', fontSize: 11, color: isComplete ? 'var(--mm-pos)' : goal.color, fontWeight: 600 }}>{Math.round(pct)}%</span>
      </div>
      <div className="mm-track" style={{ height: 6 }}>
        <div className="mm-track-fill" style={{ width: `${pct}%`, background: isComplete ? 'var(--mm-pos)' : goal.color }} />
      </div>

      {/* Action area */}
      <div style={{ marginTop: 14 }}>
        {mode === 'add' && (
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <span style={{ fontSize: 12, color: 'var(--mm-ink-3)', whiteSpace: 'nowrap' }}>Add to goal:</span>
            <div style={{ position: 'relative', flex: 1 }}>
              <span style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--mm-ink-3)', fontSize: 14 }}>$</span>
              <input
                style={{ width: '100%', background: 'var(--mm-surface-2)', border: '1px solid var(--mm-acid)', borderRadius: 8, color: 'var(--mm-ink)', fontSize: 14, padding: '8px 10px 8px 24px', fontFamily: 'var(--mm-mono)', outline: 'none', boxSizing: 'border-box' }}
                type="number" inputMode="decimal" placeholder="20.00"
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={e => { if (e.key === 'Enter') handleAdd(); if (e.key === 'Escape') setMode(null); }}
                autoFocus
              />
            </div>
            <button onClick={handleAdd} style={{ width: 34, height: 34, borderRadius: 8, background: 'var(--mm-acid)', color: 'var(--mm-acid-ink)', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <IconCheck size={16} />
            </button>
            <button onClick={() => setMode(null)} style={{ width: 34, height: 34, borderRadius: 8, background: 'var(--mm-surface-2)', border: '1px solid var(--mm-line)', color: 'var(--mm-ink-3)', cursor: 'pointer', fontSize: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, fontFamily: 'var(--mm-sans)' }}>×</button>
          </div>
        )}

        {mode === 'adjust' && (
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <span style={{ fontSize: 12, color: 'var(--mm-ink-3)', whiteSpace: 'nowrap' }}>Set balance:</span>
            <div style={{ position: 'relative', flex: 1 }}>
              <span style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--mm-ink-3)', fontSize: 14 }}>$</span>
              <input
                style={{ width: '100%', background: 'var(--mm-surface-2)', border: '1px solid var(--mm-line)', borderRadius: 8, color: 'var(--mm-ink)', fontSize: 14, padding: '8px 10px 8px 24px', fontFamily: 'var(--mm-mono)', outline: 'none', boxSizing: 'border-box' }}
                type="number" inputMode="decimal"
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={e => { if (e.key === 'Enter') handleAdjust(); if (e.key === 'Escape') setMode(null); }}
                autoFocus
              />
            </div>
            <button onClick={handleAdjust} style={{ width: 34, height: 34, borderRadius: 8, background: 'var(--mm-surface-2)', border: '1px solid var(--mm-line)', color: 'var(--mm-pos)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <IconCheck size={16} />
            </button>
            <button onClick={() => setMode(null)} style={{ width: 34, height: 34, borderRadius: 8, background: 'var(--mm-surface-2)', border: '1px solid var(--mm-line)', color: 'var(--mm-ink-3)', cursor: 'pointer', fontSize: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, fontFamily: 'var(--mm-sans)' }}>×</button>
          </div>
        )}

        {mode === null && (
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <button onClick={() => openMode('add')} style={{ flex: 1, padding: '9px 0', borderRadius: 'var(--mm-r-md)', background: 'var(--mm-acid)', color: 'var(--mm-acid-ink)', border: 'none', fontSize: 12, fontWeight: 600, cursor: 'pointer', fontFamily: 'var(--mm-sans)' }}>
              + Add to goal
            </button>
            <button onClick={() => openMode('adjust')} style={{ padding: '9px 14px', borderRadius: 'var(--mm-r-md)', background: 'var(--mm-surface-2)', border: '1px solid var(--mm-line)', color: 'var(--mm-ink-3)', fontSize: 11, cursor: 'pointer', fontFamily: 'var(--mm-sans)' }}>
              Adjust
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
