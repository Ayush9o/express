import { NavLink } from 'react-router';
import { Logo } from './Logo';

const links = [
  { to: '/projects', label: 'Projects' },
  { to: '/chat', label: 'Chat' },
  { to: '/live', label: 'Live demo' },
  { to: '/settings', label: 'Settings' },
];

export function Sidebar() {
  return (
    <aside className="hidden w-60 shrink-0 border-r border-gray-200 bg-white p-6 md:block">
      <Logo />
      <nav className="mt-8 flex flex-col gap-1 text-sm">
        {links.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            className={({ isActive }) =>
              isActive
                ? 'rounded-md bg-teal-50 px-3 py-2 font-medium text-teal-700'
                : 'rounded-md px-3 py-2 text-gray-600 hover:bg-gray-100'
            }
          >
            {link.label}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}
