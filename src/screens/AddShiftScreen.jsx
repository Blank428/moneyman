import { useState, useMemo } from 'react';
import { useStore } from '../data/store';
import { ScreenHeader, Eyebrow } from '../components/ui';
import { hoursFromTimes, isoToday, fmtK } from '../utils/fmt';
import { EMPLOYER_TYPES } from '../utils/calc';

const BLANK = {
  type:       'security',
  employer:   '',
  role:       '',
  date:       isoToday(),
  start:      '18:00',
  end:        '23:00',
  rate:       '',
  status:     'booked',
  actual_net: '',
};

export default function AddShiftScreen({ onClose, existingShift }) {
  const { addShift, updateShift, shifts, settings, setBalance } = useStore();
  const isEdit = !!existingShift;
  const bankConnected = settings.bank_connected || false;

  const [form, setForm] = useState(() =>
    existingShift
      ? { ...BLANK, ...existingShift, actual_net: existingShift.net != null ? String(existingShift.net) : '', rate: String(existingShift.rate) }
      : BLANK
  );
  const [saving, setSaving]           = useState(false);
  const [error,  setError]            = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);

  const taxRate = settings.taxRate ?? 0.20;
  const set     = (k, v) => { setForm(f => ({ ...f, [k]: v })); setError(''); };

  const hours = hoursFromTimes(form.start, form.end);
  const gross = hours * Number(form.rate || 0);
  const estNet = gross * (1 - taxRate);

  // ── Employer suggestions from past shifts ─────────────────
  const recentEmployers = useMemo(() => {
    const seen   = new Map();
    const source = isEdit ? shifts.filter(s => s.id !== existingShift?.id) : shifts;
    source.forEach(s => {
      if (!seen.has(s.employer)) {
        seen.set(s.employer, { employer: s.employer, type: s.type, rate: s.rate });
      }
    });
    return Array.from(seen.values()).slice(0, 6);
  }, [shifts, isEdit, existingShift]);

  const filteredSuggestions = form.employer.length > 0
    ? recentEmployers.filter(e => e.employer.toLowerCase().includes(form.employer.toLowerCase()) && e.employer.toLowerCase() !== form.employer.toLowerCase())
    : [];

  // ── Rate presets from recent shifts ───────────────────────
  const ratePresets = useMemo(() => {
    const counts = {};
    shifts.forEach(s => { counts[s.rate] = (counts[s.rate] || 0) + 1; });
    return Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 4)
      .map(([r]) => Number(r));
  }, [shifts]);

  const fillEmployer = (suggestion) => {
    setForm(f => ({ ...f, employer: suggestion.employer, type: suggestion.type, rate: String(suggestion.rate) }));
    setShowSuggestions(false);
  };

  const handleSave = async () => {
    if (!form.employer.trim()) { setError('Employer is required'); return; }
    if (hours <= 0)            { setError('End time must be after start time'); return; }
    if (!form.rate || Number(form.rate) <= 0) { setError('Hourly rate is required'); return; }

    const net = form.status === 'paid'
      ? (form.actual_net ? parseFloat(form.actual_net) : parseFloat(estNet.toFixed(2)))
      : null;

    setSaving(true);
    try {
      const data = { ...form, hours, rate: Number(form.rate), net, actual_net: undefined };
      if (isEdit) {
        await updateShift(existingShift.id, data);
      } else {
        await addShift(data);
        // Manual mode + paid: deposit won't come through Plaid, add to balance now
        if (!bankConnected && form.status === 'paid' && net != null) {
          await setBalance((settings.balance || 0) + net);
        }
      }
      onClose();
    } catch {
      setError('Failed to save shift');
      setSaving(false);
    }
  };

  return (
    <div className="mm-scroll mm-safe-top mm-sheet" style={{ paddingBottom: 40, background: 'var(--mm-bg)', minHeight: '100%' }}>
      <ScreenHeader title={isEdit ? 'Edit shift' : 'Log shift'} onBack={onClose} />

      <div style={{ padding: '0 20px', display: 'flex', flexDirection: 'column', gap: 20 }}>

        {/* Type */}
        <div>
          <label className="mm-label">Type</label>
          <div style={{ display: 'flex', gap: 8 }}>
            {Object.entries(EMPLOYER_TYPES).map(([k, t]) => (
              <button key={k} onClick={() => set('type', k)} style={{ flex: 1, padding: '10px 0', borderRadius: 'var(--mm-r-md)', fontSize: 13, fontWeight: 600, cursor: 'pointer', fontFamily: 'var(--mm-sans)', background: form.type === k ? t.color + '22' : 'var(--mm-surface-2)', color: form.type === k ? t.color : 'var(--mm-ink-2)', border: form.type === k ? `1px solid ${t.color}66` : '1px solid var(--mm-line)' }}>
                {t.label}
              </button>
            ))}
          </div>
        </div>

        {/* Employer with autocomplete */}
        <div style={{ position: 'relative' }}>
          <label className="mm-label">Employer</label>
          {/* Recent employer quick-fills (shown when field is empty and focused) */}
          {recentEmployers.length > 0 && !form.employer && (
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 8 }}>
              {recentEmployers.map(e => (
                <button key={e.employer} onClick={() => fillEmployer(e)} style={{ padding: '5px 10px', borderRadius: 999, fontSize: 11, fontWeight: 600, background: 'var(--mm-surface-2)', border: '1px solid var(--mm-line)', color: 'var(--mm-ink-2)', cursor: 'pointer', fontFamily: 'var(--mm-sans)' }}>
                  {e.employer}
                </button>
              ))}
            </div>
          )}
          <input
            className="mm-input"
            placeholder="e.g. Vega Personnel"
            value={form.employer}
            onChange={e => { set('employer', e.target.value); setShowSuggestions(true); }}
            onBlur={() => setTimeout(() => setShowSuggestions(false), 150)}
          />
          {/* Dropdown suggestions while typing */}
          {showSuggestions && filteredSuggestions.length > 0 && (
            <div style={{ position: 'absolute', top: '100%', left: 0, right: 0, background: 'var(--mm-surface-2)', border: '1px solid var(--mm-line)', borderRadius: 'var(--mm-r-md)', overflow: 'hidden', zIndex: 10, marginTop: 4 }}>
              {filteredSuggestions.map(e => (
                <button key={e.employer} onClick={() => fillEmployer(e)} style={{ width: '100%', padding: '11px 14px', textAlign: 'left', background: 'none', border: 'none', cursor: 'pointer', fontSize: 13, fontFamily: 'var(--mm-sans)', color: 'var(--mm-ink)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span>{e.employer}</span>
                  <span style={{ fontSize: 11, color: 'var(--mm-ink-3)' }}>{EMPLOYER_TYPES[e.type]?.label} · ${e.rate}/h</span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Role */}
        <div>
          <label className="mm-label">Role (optional)</label>
          <input className="mm-input" placeholder="e.g. Door, Gate, Crowd control" value={form.role} onChange={e => set('role', e.target.value)} />
        </div>

        {/* Date */}
        <div>
          <label className="mm-label">Date</label>
          <input className="mm-input" type="date" value={form.date} onChange={e => set('date', e.target.value)} />
        </div>

        {/* Times */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          <div>
            <label className="mm-label">Start</label>
            <input className="mm-input" type="time" value={form.start} onChange={e => set('start', e.target.value)} />
          </div>
          <div>
            <label className="mm-label">End</label>
            <input className="mm-input" type="time" value={form.end} onChange={e => set('end', e.target.value)} />
          </div>
        </div>

        {/* Rate */}
        <div>
          <label className="mm-label">Hourly rate (CAD)</label>
          {ratePresets.length > 0 && (
            <div style={{ display: 'flex', gap: 6, marginBottom: 8 }}>
              {ratePresets.map(r => (
                <button key={r} onClick={() => set('rate', String(r))} style={{ padding: '5px 12px', borderRadius: 999, fontSize: 12, fontWeight: 600, background: Number(form.rate) === r ? 'var(--mm-acid)' : 'var(--mm-surface-2)', color: Number(form.rate) === r ? 'var(--mm-acid-ink)' : 'var(--mm-ink-2)', border: Number(form.rate) === r ? 'none' : '1px solid var(--mm-line)', cursor: 'pointer', fontFamily: 'var(--mm-sans)' }}>
                  ${r}/h
                </button>
              ))}
            </div>
          )}
          <div style={{ position: 'relative' }}>
            <span style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--mm-ink-3)', fontSize: 15 }}>$</span>
            <input className="mm-input" style={{ paddingLeft: 26 }} type="number" inputMode="decimal" placeholder="28" value={form.rate} onChange={e => set('rate', e.target.value)} />
          </div>
        </div>

        {/* Status */}
        <div>
          <label className="mm-label">Status</label>
          <div style={{ display: 'flex', gap: 8 }}>
            {['booked', 'paid'].map(s => (
              <button key={s} onClick={() => set('status', s)} style={{ flex: 1, padding: '10px 0', borderRadius: 'var(--mm-r-md)', fontSize: 13, fontWeight: 600, cursor: 'pointer', fontFamily: 'var(--mm-sans)', background: form.status === s ? 'var(--mm-acid)' : 'var(--mm-surface-2)', color: form.status === s ? 'var(--mm-acid-ink)' : 'var(--mm-ink-2)', border: form.status === s ? 'none' : '1px solid var(--mm-line)' }}>
                {s.charAt(0).toUpperCase() + s.slice(1)}
              </button>
            ))}
          </div>
        </div>

        {/* Actual amount received — only shown when status is paid */}
        {form.status === 'paid' && (
          <div>
            <label className="mm-label">Actual amount deposited (optional)</label>
            <div style={{ fontSize: 11, color: 'var(--mm-ink-3)', marginBottom: 8 }}>
              Leave blank to use the {Math.round(taxRate * 100)}% tax estimate ({fmtK(estNet)})
            </div>
            <div style={{ position: 'relative' }}>
              <span style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--mm-ink-3)', fontSize: 15 }}>$</span>
              <input className="mm-input" style={{ paddingLeft: 26 }} type="number" inputMode="decimal" placeholder={estNet.toFixed(2)} value={form.actual_net} onChange={e => set('actual_net', e.target.value)} />
            </div>
          </div>
        )}

        {/* Preview */}
        {hours > 0 && Number(form.rate) > 0 && (
          <div style={{ background: 'var(--mm-surface)', border: '1px solid var(--mm-line)', borderRadius: 'var(--mm-r-md)', padding: 14 }}>
            <Eyebrow style={{ marginBottom: 8 }}>Preview</Eyebrow>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
              <span style={{ color: 'var(--mm-ink-3)' }}>{hours}h × ${form.rate}/h</span>
              <span className="mm-tnum" style={{ fontWeight: 600 }}>${gross.toFixed(2)} gross</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginTop: 4 }}>
              <span style={{ color: 'var(--mm-ink-3)' }}>~{Math.round(taxRate * 100)}% tax</span>
              <span className="mm-tnum" style={{ fontWeight: 600, color: 'var(--mm-pos)' }}>${estNet.toFixed(2)} est. net</span>
            </div>
          </div>
        )}

        {error && <div style={{ fontSize: 12, color: 'var(--mm-neg)' }}>{error}</div>}

        <button className="mm-btn mm-btn-acid" style={{ width: '100%', padding: 16, fontSize: 15, borderRadius: 'var(--mm-r-md)', opacity: saving ? 0.7 : 1 }} onClick={handleSave} disabled={saving}>
          {saving ? 'Saving…' : isEdit ? 'Save changes' : 'Add shift'}
        </button>
      </div>
    </div>
  );
}
