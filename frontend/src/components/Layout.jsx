import { useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../auth.jsx';

const GROUPS = [
  { title: 'Employee', links: [['/employees/new', 'Create'], ['/employees', 'Search']] },
  {
    title: 'More',
    links: [
      ['/more/tabs', 'Multiple Tabs'],
      ['/more/menu', 'Menu'],
      ['/more/autocomplete', 'Autocomplete'],
      ['/more/collapsible', 'Collapsible Content'],
      ['/more/images', 'Images'],
      ['/more/slider', 'Slider'],
      ['/more/tooltips', 'Tooltips'],
      ['/more/popups', 'Popups'],
      ['/more/links', 'Links'],
      ['/more/css-properties', 'CSS Properties'],
      ['/more/iframes', 'iFrames'],
    ],
  },
];

/** Top bar and side menu around every page. */
export default function Layout() {
  const { user, logout } = useAuth();
  const { pathname } = useLocation();
  const [menuOpen, setMenuOpen] = useState(false); // small screens only
  const [error, setError] = useState('');

  useEffect(() => setMenuOpen(false), [pathname]);

  return (
    <>
      <header className="topbar">
        <button className="menu-button" aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}>
          Menu
        </button>
        <strong>Magnus Clone</strong>
        <span className="user">{user.name}</span>
        <button onClick={() => logout().catch((e) => setError(e.message))}>Logout</button>
      </header>
      <div className="body">
        <nav className={menuOpen ? 'sidebar open' : 'sidebar'} aria-label="Main">
          <NavLink to="/">Home</NavLink>
          {GROUPS.map(({ title, links }) => (
            <details key={title} open>
              <summary>{title}</summary>
              {links.map(([to, label]) => (
                <NavLink key={to} to={to} end>{label}</NavLink>
              ))}
            </details>
          ))}
        </nav>
        <main>
          {error && <p className="message error" role="alert">{error}</p>}
          <Outlet />
        </main>
      </div>
    </>
  );
}
