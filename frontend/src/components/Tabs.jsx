import { useId, useState } from 'react';

/** tabs: [{ title, content }]. Left and right arrow keys move between the tabs. */
export default function Tabs({ tabs }) {
  const [active, setActive] = useState(0);
  const id = useId();

  function onKeyDown(event) {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
    if (!step) return;
    const next = (active + step + tabs.length) % tabs.length;
    setActive(next);
    event.currentTarget.children[next].focus();
  }

  return (
    <div className="card">
      <div className="tabs" role="tablist" onKeyDown={onKeyDown}>
        {tabs.map(({ title }, index) => (
          <button
            key={title}
            role="tab"
            id={`${id}-tab-${index}`}
            aria-selected={index === active}
            aria-controls={`${id}-panel`}
            tabIndex={index === active ? 0 : -1}
            onClick={() => setActive(index)}
          >
            {title}
          </button>
        ))}
      </div>
      <div key={active} role="tabpanel" id={`${id}-panel`} aria-labelledby={`${id}-tab-${active}`}>
        {tabs[active].content}
      </div>
    </div>
  );
}
