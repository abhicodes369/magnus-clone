import { useEffect, useId, useState } from 'react';
import { api } from '../../api.js';
import Tabs from '../../components/Tabs.jsx';

/** Text box with suggestions from the server. Works with the mouse and with the arrow keys, Enter and Esc. */
function SuggestBox({ label, value, onChange, onSelect, exclude = [] }) {
  const [words, setWords] = useState([]);
  const [active, setActive] = useState(-1);
  const [open, setOpen] = useState(false);
  const [error, setError] = useState('');
  const listId = useId();

  useEffect(() => {
    if (!open || !value.trim()) {
      setWords([]);
      return;
    }
    const controller = new AbortController();
    // Waits until the user stops typing, so there is not one request for each letter
    const timer = setTimeout(() => {
      api(`/technologies?q=${encodeURIComponent(value)}`, { signal: controller.signal }).then(
        (found) => {
          setWords(found);
          setActive(-1);
          setError('');
        },
        (e) => e.name !== 'AbortError' && setError(e.message),
      );
    }, 200);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [value, open]);

  const shown = open ? words.filter((word) => !exclude.includes(word)) : [];

  function select(word) {
    onSelect(word);
    setOpen(false);
  }

  function onKeyDown(event) {
    if (event.key === 'Escape') setOpen(false);
    if (!shown.length) return;
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      const step = event.key === 'ArrowDown' ? 1 : -1;
      setActive(active < 0 && step < 0 ? shown.length - 1 : (active + step + shown.length) % shown.length);
    }
    if (event.key === 'Enter' && active >= 0) {
      event.preventDefault();
      select(shown[active]);
    }
  }

  return (
    <div className="suggest">
      <label>
        {label}
        <input
          role="combobox"
          autoComplete="off"
          aria-expanded={shown.length > 0}
          aria-controls={listId}
          aria-activedescendant={active >= 0 ? `${listId}-${active}` : undefined}
          value={value}
          onChange={(event) => {
            onChange(event.target.value);
            setOpen(true);
          }}
          onKeyDown={onKeyDown}
          onBlur={() => setOpen(false)}
        />
      </label>
      {shown.length > 0 && (
        <ul role="listbox" id={listId} aria-label="Suggestions">
          {shown.map((word, index) => (
            <li
              key={word}
              id={`${listId}-${index}`}
              role="option"
              aria-selected={index === active}
              // mousedown comes before the blur that closes the list
              onMouseDown={(event) => {
                event.preventDefault();
                select(word);
              }}
            >
              {word}
            </li>
          ))}
        </ul>
      )}
      {error && <p className="message error" role="alert">{error}</p>}
    </div>
  );
}

function SingleValue() {
  const [value, setValue] = useState('');
  return <SuggestBox label="Technology" value={value} onChange={setValue} onSelect={setValue} />;
}

function MultipleValues() {
  const [text, setText] = useState('');
  const [chosen, setChosen] = useState([]);
  return (
    <>
      <SuggestBox
        label="Technologies"
        value={text}
        exclude={chosen}
        onChange={setText}
        onSelect={(word) => {
          setChosen([...chosen, word]);
          setText('');
        }}
      />
      <ul className="chips" aria-label="Chosen technologies">
        {chosen.map((word) => (
          <li key={word}>
            {word}
            <button aria-label={`Remove ${word}`} onClick={() => setChosen(chosen.filter((other) => other !== word))}>×</button>
          </li>
        ))}
      </ul>
    </>
  );
}

export default function Autocomplete() {
  return (
    <>
      <h1>Autocomplete</h1>
      <Tabs
        tabs={[
          { title: 'Single value', content: <SingleValue /> },
          { title: 'Multiple values', content: <MultipleValues /> },
        ]}
      />
      <p>Type a letter, for example &quot;ja&quot;.</p>
    </>
  );
}
