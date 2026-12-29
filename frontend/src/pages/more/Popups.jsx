import { useState } from 'react';
import Dialog from '../../components/Dialog.jsx';

export default function Popups() {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [result, setResult] = useState('Nothing yet.');

  function openWindow(address, name) {
    const popup = window.open(address, name, 'width=600,height=400');
    setResult(popup ? 'A new window opened.' : 'The browser blocked the window. Allow popups for this site.');
    popup?.focus();
  }

  return (
    <>
      <h1>Popups</h1>
      <div className="card">
        <div className="actions">
          <button onClick={() => openWindow('/frames/clock.html', 'clock')}>Popup window</button>
          {/* The same name uses the same window again. A new name opens another one. */}
          <button onClick={() => openWindow('/frames/clock.html', `clock-${Date.now()}`)}>Another popup window</button>
          <button onClick={() => window.open(window.location.href, '_blank')}>Duplicate tab</button>
          <button onClick={() => setDialogOpen(true)}>In-page popup</button>
          <button onClick={() => { window.alert('This is an alert.'); setResult('The alert was closed.'); }}>Alert box</button>
          <button onClick={() => setResult(window.confirm('Do you agree?') ? 'You chose OK.' : 'You chose Cancel.')}>Confirm box</button>
          <button
            onClick={() => {
              const name = window.prompt('What is your name?');
              setResult(name === null ? 'You cancelled the prompt.' : `Hello, ${name.trim() || 'guest'}.`);
            }}
          >
            Prompt box
          </button>
        </div>
        <p role="status">Result: {result}</p>
      </div>
      {dialogOpen && (
        <Dialog title="In-page popup" onClose={() => setDialogOpen(false)}>
          <p>This popup is part of the page, so the browser cannot block it.</p>
          <button onClick={() => setDialogOpen(false)}>Close</button>
        </Dialog>
      )}
    </>
  );
}
