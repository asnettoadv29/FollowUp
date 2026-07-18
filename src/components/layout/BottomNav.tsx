import { NavLink } from 'react-router-dom';

const items = [
  { to: '/', label: 'Início', icon: '🏠', end: true },
  { to: '/compras', label: 'Compras', icon: '🧾' },
  { to: '/fotos', label: 'Fotos', icon: '📷' },
  { to: '/etapas', label: 'Etapas', icon: '🏗️' },
  { to: '/config', label: 'Config', icon: '⚙️' },
];

export function BottomNav() {
  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-brand-100 bg-white/95 backdrop-blur pb-[env(safe-area-inset-bottom)]">
      <ul className="mx-auto flex max-w-lg justify-around">
        {items.map((item) => (
          <li key={item.to} className="flex-1">
            <NavLink
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `flex flex-col items-center gap-0.5 py-2.5 text-[11px] font-medium ${
                  isActive ? 'text-brand-700' : 'text-brand-300'
                }`
              }
            >
              <span className="text-xl leading-none">{item.icon}</span>
              {item.label}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
