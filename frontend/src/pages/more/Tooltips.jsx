import { useState } from 'react';

/** Shows the text when the mouse or the keyboard is on the button (see .tooltip in styles.css). */
export default function Tooltips() {
  const [clicked, setClicked] = useState(false);
  return (
    <>
      <h1>Tooltips</h1>
      <div className="card">
        <span className="tooltip">
          <button className="primary" aria-describedby="tip" onClick={() => setClicked(true)}>
            Check the tooltip, then click
          </button>
          <span role="tooltip" id="tip">{clicked ? 'You clicked the button.' : 'You have not clicked the button yet.'}</span>
        </span>
      </div>
    </>
  );
}
