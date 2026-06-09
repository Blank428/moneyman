// MoneyMan — icon library

const Icon = ({ size = 20, color = 'currentColor', children, ...rest }) => (
  <svg
    width={size} height={size} viewBox="0 0 24 24"
    fill="none" stroke={color} strokeWidth="1.8"
    strokeLinecap="round" strokeLinejoin="round"
    style={{ flexShrink: 0 }}
    {...rest}
  >
    {children}
  </svg>
);

export const IconHome = (p) => <Icon {...p}>
  <path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/>
</Icon>;

export const IconShifts = (p) => <Icon {...p}>
  <rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>
</Icon>;

export const IconSpending = (p) => <Icon {...p}>
  <rect x="1" y="4" width="22" height="16" rx="2" ry="2"/>
  <line x1="1" y1="10" x2="23" y2="10" strokeWidth="3.5" strokeLinecap="butt"/>
</Icon>;

export const IconGoals = (p) => <Icon {...p}>
  <circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>
</Icon>;

export const IconSettings = (p) => <Icon {...p}>
  <circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 012.83-2.83l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z"/>
</Icon>;

export const IconPlus = (p) => <Icon {...p}>
  <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
</Icon>;

export const IconBack = (p) => <Icon {...p}>
  <polyline points="15 18 9 12 15 6"/>
</Icon>;

export const IconChevron = (p) => <Icon {...p}>
  <polyline points="9 18 15 12 9 6"/>
</Icon>;

export const IconChevronDown = (p) => <Icon {...p}>
  <polyline points="6 9 12 15 18 9"/>
</Icon>;

export const IconSearch = (p) => <Icon {...p}>
  <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
</Icon>;

export const IconArrowDown = (p) => <Icon {...p}>
  <line x1="12" y1="5" x2="12" y2="19"/><polyline points="19 12 12 19 5 12"/>
</Icon>;

export const IconArrowUp = (p) => <Icon {...p}>
  <line x1="12" y1="19" x2="12" y2="5"/><polyline points="5 12 12 5 19 12"/>
</Icon>;

export const IconWarn = (p) => <Icon {...p}>
  <path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>
</Icon>;

export const IconSpark = (p) => <Icon {...p}>
  <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>
</Icon>;

export const IconBolt = (p) => <Icon {...p}>
  <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>
</Icon>;

export const IconEye = (p) => <Icon {...p}>
  <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>
</Icon>;

export const IconShield = (p) => <Icon {...p}>
  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
</Icon>;

export const IconMedical = (p) => <Icon {...p}>
  <path d="M22 12h-4l-3 9L9 3l-3 9H2"/>
</Icon>;

export const IconMic = (p) => <Icon {...p}>
  <path d="M12 1a3 3 0 00-3 3v8a3 3 0 006 0V4a3 3 0 00-3-3z"/><path d="M19 10v2a7 7 0 01-14 0v-2"/><line x1="12" y1="19" x2="12" y2="23"/><line x1="8" y1="23" x2="16" y2="23"/>
</Icon>;

export const IconRent = (p) => <Icon {...p}>
  <path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z"/>
</Icon>;

export const IconGroceries = (p) => <Icon {...p}>
  <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 01-8 0"/>
</Icon>;

export const IconTransport = (p) => <Icon {...p}>
  <rect x="1" y="3" width="15" height="13"/><polygon points="16 8 20 8 23 11 23 16 16 16 16 8"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/>
</Icon>;

export const IconCoffee = (p) => <Icon {...p}>
  <path d="M18 8h1a4 4 0 010 8h-1"/><path d="M2 8h16v9a4 4 0 01-4 4H6a4 4 0 01-4-4V8z"/><line x1="6" y1="1" x2="6" y2="4"/><line x1="10" y1="1" x2="10" y2="4"/><line x1="14" y1="1" x2="14" y2="4"/>
</Icon>;

export const IconSubs = (p) => <Icon {...p}>
  <path d="M21 16V8a2 2 0 00-1-1.73l-7-4a2 2 0 00-2 0l-7 4A2 2 0 003 8v8a2 2 0 001 1.73l7 4a2 2 0 002 0l7-4A2 2 0 0021 16z"/>
</Icon>;

export const IconFun = (p) => <Icon {...p}>
  <circle cx="12" cy="12" r="10"/><path d="M8 14s1.5 2 4 2 4-2 4-2"/><line x1="9" y1="9" x2="9.01" y2="9"/><line x1="15" y1="9" x2="15.01" y2="9"/>
</Icon>;

export const IconLink = (p) => <Icon {...p}>
  <path d="M10 13a5 5 0 007.54.54l3-3a5 5 0 00-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 00-7.54-.54l-3 3a5 5 0 007.07 7.07l1.71-1.71"/>
</Icon>;

export const IconCheck = (p) => <Icon {...p}>
  <polyline points="20 6 9 17 4 12"/>
</Icon>;

export const IconTrash = (p) => <Icon {...p}>
  <polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4a1 1 0 011-1h4a1 1 0 011 1v2"/>
</Icon>;

export const IconEdit = (p) => <Icon {...p}>
  <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/>
</Icon>;

// Icon registry for dynamic lookup
export const ICON_MAP = {
  IconHome, IconShifts, IconSpending, IconGoals, IconSettings,
  IconPlus, IconBack, IconChevron, IconChevronDown, IconSearch,
  IconArrowDown, IconArrowUp, IconWarn, IconSpark, IconBolt,
  IconEye, IconShield, IconMedical, IconMic,
  IconRent, IconGroceries, IconTransport, IconCoffee, IconSubs, IconFun,
  IconLink, IconCheck, IconTrash, IconEdit,
};
