import { useState } from 'react';
import { useStore } from '../data/store';
import { ScreenHeader, Eyebrow } from '../components/ui';
import { fmtK } from '../utils/fmt';

const GOAL_COLORS = ['#6BE087', '#D4FF3A', '#FF9B6B', '#7BA7FF', '#FF6B9E', '#C79EFF', '#FFB648'];
const GOAL_ICONS  = [
  { key: 'IconShield', emoji: '🛡' },
  { key: 'IconBolt',   emoji: '⚡' },
  { key: 'IconSpark',  emoji: '✨' },
  { key: 'IconHome',   emoji: '🏠' },
  { key: 'IconGoals',  emoji: '🎯' },
  { key: 'IconMic',    emoji: '🎤' },
];

const EMPTY = {
  name:     '',
  target:   '',
  current:  '0',
  color:    '#6BE087',
  icon:     'IconShield',
  deadline: (() => { const d = new Date(); d.setFullYear(d.getFullYear() + 1); return d.toISOString().slice(0, 10); })(),
};

export default function AddGoalScreen({ onClose }) {
  const { addGoal } = useStore();
  const [form,   setForm]   = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [error,  setError]  = useState('');

  const set = (k, v) => { setForm(f => ({ ...f, [k]: v })); setError(''); };

  const handleSave = async () => {
    if (!form.name.trim())                    { setError('Name is required'); return; }
    if (!form.target || Number(form.target) <= 0) { setError('Target amount must be greater than $0'); return; }
    if (Number(form.current) < 0)             { setError('Already saved can\'t be negative'); return; }
    if (Number(form.current) > Number(form.target)) { setError('Already saved can\'t exceed the target'); return; }

    setSaving(true);
    try {
      await addGoal({
        name:     form.name.trim(),
        target:   parseFloat(form.target),
        current:  parseFloat(form.current) || 0,
        color:    form.color,
        icon:     form.icon,
        deadline: form.deadline || null,
      });
      onClose();
    } catch {
      setError('Failed to save');
      setSaving(false);
    }
  };

  const pct = form.target ? Math.min(((parseFloat(form.current) || 0) / parseFloat(form.target)) * 100, 100) : 0;

  return (
    <div className="mm-scroll mm-safe-top mm-sheet" style={{ paddingBottom: 40, background: 'var(--mm-bg)', minHeight: '100%' }}>
      <ScreenHeader title="New goal" onBack={onClose} />

      <div style={{ padding: '0 20px', display: 'flex', flexDirection: 'column', gap: 20 }}>

        <div>
          <label className="mm-label">Goal name</label>
          <input className="mm-input" placeholder="e.g. Emergency fund" value={form.name} onChange={e => set('name', e.target.value)} />
        </div>

        <div>
          <label className="mm-label">Target amount</label>
          <div style={{ position: 'relative' }}>
            <span style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--mm-ink-3)', fontSize: 15 }}>$</span>
            <input className="mm-input" style={{ paddingLeft: 26 }} type="number" inputMode="decimal" placeholder="5000" value={form.target} onChange={e => set('target', e.target.value)} />
          </div>
        </div>

        <div>
          <label className="mm-label">Already saved (optional)</label>
          <div style={{ position: 'relative' }}>
            <span style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--mm-ink-3)', fontSize: 15 }}>$</span>
            <input className="mm-input" style={{ paddingLeft: 26 }} type="number" inputMode="decimal" placeholder="0" value={form.current} onChange={e => set('current', e.target.value)} />
          </div>
        </div>

        <div>
          <label className="mm-label">Target date (optional)</label>
          <input className="mm-input" type="date" value={form.deadline} onChange={e => set('deadline', e.target.value)} />
        </div>

        <div>
          <label className="mm-label">Colour</label>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            {GOAL_COLORS.map(c => (
              <button key={c} onClick={() => set('color', c)} style={{ width: 36, height: 36, borderRadius: 999, background: c, border: form.color === c ? '3px solid var(--mm-ink)' : '3px solid transparent', cursor: 'pointer' }} />
            ))}
          </div>
        </div>

        <div>
          <label className="mm-label">Icon</label>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {GOAL_ICONS.map(({ key, emoji }) => (
              <button key={key} onClick={() => set('icon', key)} style={{ width: 44, height: 44, borderRadius: 12, fontSize: 22, background: form.icon === key ? form.color + '33' : 'var(--mm-surface-2)', border: form.icon === key ? `1px solid ${form.color}66` : '1px solid var(--mm-line)', cursor: 'pointer' }}>
                {emoji}
              </button>
            ))}
          </div>
        </div>

        {/* Preview */}
        {form.target && parseFloat(form.target) > 0 && (
          <div style={{ background: 'var(--mm-surface)', border: '1px solid var(--mm-line)', borderRadius: 'var(--mm-r-md)', padding: 14 }}>
            <Eyebrow style={{ marginBottom: 8 }}>Preview</Eyebrow>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 8 }}>
              <span style={{ fontSize: 13, fontWeight: 600 }}>{form.name || 'Goal'}</span>
              <span className="mm-tnum" style={{ fontSize: 12, color: 'var(--mm-ink-3)' }}>
                <span style={{ color: 'var(--mm-ink)' }}>{fmtK(parseFloat(form.current) || 0)}</span> / {fmtK(parseFloat(form.target))}
              </span>
            </div>
            <div className="mm-track" style={{ height: 5 }}>
              <div className="mm-track-fill" style={{ width: `${pct}%`, background: form.color }} />
            </div>
          </div>
        )}

        {error && <div style={{ fontSize: 12, color: 'var(--mm-neg)' }}>{error}</div>}

        <button className="mm-btn mm-btn-acid" style={{ width: '100%', padding: 16, fontSize: 15, borderRadius: 'var(--mm-r-md)', opacity: saving ? 0.7 : 1 }} onClick={handleSave} disabled={saving}>
          {saving ? 'Saving…' : 'Create goal'}
        </button>
      </div>
    </div>
  );
}
