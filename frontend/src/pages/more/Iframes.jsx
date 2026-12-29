import { useEffect, useState } from 'react';

export default function Iframes() {
  const [text, setText] = useState('');

  useEffect(() => {
    function onMessage(event) {
      // Accept messages only from this site
      if (event.origin === window.location.origin && typeof event.data?.text === 'string') setText(event.data.text);
    }
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, []);

  return (
    <>
      <h1>iFrames</h1>
      <div className="card frames">
        <section>
          <h2>Another page</h2>
          <iframe src="/frames/clock.html" title="Clock" />
        </section>
        <section>
          <h2>Frame that talks to this page</h2>
          <iframe src="/frames/message.html" title="Message" />
          <p role="status">{text ? `The frame sent: ${text}` : 'No message yet.'}</p>
        </section>
        <section>
          <h2>A page of this app</h2>
          <iframe src="/more/slider" title="Slider page" />
        </section>
      </div>
    </>
  );
}
