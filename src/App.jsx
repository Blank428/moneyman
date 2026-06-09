import { useState } from 'react';
import { TabBar }           from './components/TabBar';
import FabSheet             from './components/FabSheet';
import HomeScreen           from './screens/HomeScreen';
import ShiftsScreen         from './screens/ShiftsScreen';
import SpendingScreen       from './screens/SpendingScreen';
import BudgetsScreen        from './screens/BudgetsScreen';
import GoalsScreen          from './screens/GoalsScreen';
import SettingsScreen       from './screens/SettingsScreen';
import AddShiftScreen       from './screens/AddShiftScreen';
import AddGoalScreen        from './screens/AddGoalScreen';
import AddTransactionScreen from './screens/AddTransactionScreen';
import { useStore }         from './data/store';

function accentGlow(hex, opacity = 0.18) {
  if (!hex || hex.length < 7) return `rgba(212,255,58,${opacity})`;
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `rgba(${r},${g},${b},${opacity})`;
}
function accentInk(hex) {
  if (!hex || hex.length < 7) return '#0A0A0A';
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255 > 0.55 ? '#0A0A0A' : '#F5F5F0';
}

export default function App() {
  const [tab,           setTab]           = useState('home');
  const [fabOpen,       setFabOpen]       = useState(false);
  const [addShiftOpen,  setAddShiftOpen]  = useState(false);
  const [editingShift,  setEditingShift]  = useState(null); // shift object | null
  const [addGoalOpen,   setAddGoalOpen]   = useState(false);
  const [addTxOpen,     setAddTxOpen]     = useState(false);

  const loading     = useStore(s => s.loading);
  const accentColor = useStore(s => s.settings?.accent_color || '#D4FF3A');

  if (loading) return <LoadingScreen />;

  const nav = setTab;

  const openAddShift = () => { setEditingShift(null); setAddShiftOpen(true); };
  const openEditShift = (shift) => { setEditingShift(shift); setAddShiftOpen(true); };
  const closeShiftScreen = () => { setAddShiftOpen(false); setEditingShift(null); };

  const screen = (() => {
    if (addShiftOpen) return (
      <AddShiftScreen
        onClose={closeShiftScreen}
        existingShift={editingShift}
      />
    );
    if (addTxOpen)   return <AddTransactionScreen onClose={() => setAddTxOpen(false)} />;
    if (addGoalOpen) return <AddGoalScreen        onClose={() => setAddGoalOpen(false)} />;
    switch (tab) {
      case 'home':     return <HomeScreen     onNav={nav} onAddShift={openAddShift} />;
      case 'shifts':   return <ShiftsScreen   onNav={nav} onAddShift={openAddShift} onEditShift={openEditShift} />;
      case 'spending': return <SpendingScreen onNav={nav} />;
      case 'budgets':  return <BudgetsScreen  onNav={nav} />;
      case 'goals':    return <GoalsScreen    onNav={nav} onAddGoal={() => setAddGoalOpen(true)} />;
      case 'settings': return <SettingsScreen onNav={nav} />;
      default:         return null;
    }
  })();

  const showTabBar = !addShiftOpen && !addGoalOpen && !addTxOpen;

  return (
    <div
      className="mm-app"
      style={{
        '--mm-acid':           accentColor,
        '--mm-acid-ink':       accentInk(accentColor),
        '--mm-acid-glow':      accentGlow(accentColor),
        '--mm-acid-glow-faint': accentGlow(accentColor, 0.08),
        '--mm-acid-glow-mid':   accentGlow(accentColor, 0.30),
      }}
    >
      {screen}

      {fabOpen && (
        <FabSheet
          onClose={() => setFabOpen(false)}
          onAddShift={() => { setFabOpen(false); openAddShift(); }}
          onAddTransaction={() => { setFabOpen(false); setAddTxOpen(true); }}
        />
      )}

      {showTabBar && (
        <TabBar tab={tab} onChange={setTab} onAdd={() => setFabOpen(true)} />
      )}
    </div>
  );
}

const LoadingScreen = () => (
  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', background: 'var(--mm-bg)' }}>
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 }}>
      <div style={{ width: 48, height: 48, borderRadius: 14, background: '#D4FF3A', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Instrument Serif, serif', fontSize: 28, color: '#0A0A0A' }}>M</div>
      <div className="mm-pulse" style={{ fontSize: 12, color: 'var(--mm-ink-4)', letterSpacing: '0.1em', textTransform: 'uppercase' }}>Loading</div>
    </div>
  </div>
);
