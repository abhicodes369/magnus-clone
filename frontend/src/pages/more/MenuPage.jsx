import { useState } from 'react';
import Tabs from '../../components/Tabs.jsx';

const MENU = [
  { name: 'Testing', items: ['Manual', { name: 'Automation', items: ['Selenium', 'Playwright'] }] },
  { name: 'Python', items: ['FastAPI', 'Django', 'Flask'] },
  { name: 'JavaScript', items: ['React', 'Angular', 'Vue'] },
  { name: 'Database', items: ['SQL Server', 'MySQL', 'SQLite'] },
];

/** Calls itself for an item that has its own items, so the menu can have any number of levels. */
function MenuItems({ items, onSelect }) {
  return (
    <ul className="menu">
      {items.map((item) => {
        const name = item.name ?? item;
        return (
          <li key={name}>
            {item.items ? (
              <details>
                <summary>{name}</summary>
                <MenuItems items={item.items} onSelect={onSelect} />
              </details>
            ) : (
              <button onClick={() => onSelect(name)}>{name}</button>
            )}
          </li>
        );
      })}
    </ul>
  );
}

function Menu({ items }) {
  const [selected, setSelected] = useState('');
  return (
    <>
      <MenuItems items={items} onSelect={setSelected} />
      <p role="status">{selected ? `You selected ${selected}.` : 'Select an item.'}</p>
    </>
  );
}

export default function MenuPage() {
  return (
    <>
      <h1>Menu</h1>
      <Tabs
        tabs={[
          { title: 'Single menu', content: <Menu items={MENU.map((item) => item.name)} /> },
          { title: 'Sub menus', content: <Menu items={MENU} /> },
        ]}
      />
    </>
  );
}
