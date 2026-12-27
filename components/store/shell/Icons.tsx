const base = { width: 22, height: 22, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.4,
  strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true } as const;

export const SearchIcon = () => <svg {...base}><circle cx="11" cy="11" r="6.5" /><path d="m16 16 4.5 4.5" /></svg>;
export const AccountIcon = () => <svg {...base}><circle cx="12" cy="8" r="3.75" /><path d="M4.5 20c1-4 4-6 7.5-6s6.5 2 7.5 6" /></svg>;
export const HeartIcon = () => <svg {...base}><path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7a4.3 4.3 0 0 1 7.5 2.8C19.5 15.4 12 20 12 20Z" /></svg>;
export const BagIcon = () => <svg {...base}><path d="M5.5 8.5h13l-1 12h-11l-1-12Z" /><path d="M9 10V7a3 3 0 0 1 6 0v3" /></svg>;
export const MenuIcon = () => <svg {...base}><path d="M3.5 8.5h17M3.5 15.5h11" /></svg>;
export const CloseIcon = () => <svg {...base}><path d="m6 6 12 12M18 6 6 18" /></svg>;
