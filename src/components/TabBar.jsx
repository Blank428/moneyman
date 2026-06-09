import { IconHome, IconShifts, IconSpending, IconGoals, IconPlus } from '../icons';

const TABS = [
  { id: 'home',     label: 'Home',   Icon: IconHome     },
  { id: 'shifts',   label: 'Shifts', Icon: IconShifts   },
  { id: null,       label: null,     Icon: null         }, // FAB spacer
  { id: 'spending', label: 'Spend',  Icon: IconSpending },
  { id: 'goals',    label: 'Goals',  Icon: IconGoals    },
];

export const TabBar = ({ tab, onChange, onAdd }) => (
  <div className="mm-tabbar">
    {TABS.map((it, i) => {
      if (it.id === null) return (
        <div key="fab" style={{ flex: 1, display: 'flex', justifyContent: 'center' }}>
          <button onClick={onAdd} style={{
            width: 50, height: 50, borderRadius: 999,
            background: 'var(--mm-acid)', color: 'var(--mm-acid-ink)',
            border: 'none', cursor: 'pointer', marginTop: -18,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: '0 8px 24px var(--mm-acid-glow)',
          }}>
            <IconPlus size={22} />
          </button>
        </div>
      );
      const active = tab === it.id;
      const Ic = it.Icon;
      return (
        <button
          key={it.id}
          className={'mm-tab' + (active ? ' active' : '')}
          onClick={() => onChange(it.id)}
        >
          <Ic size={20} />
          <span>{it.label}</span>
        </button>
      );
    })}
  </div>
);
