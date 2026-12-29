import { useState } from 'react';
import Tabs from '../../components/Tabs.jsx';

const WORKING = [
  ['https://react.dev/', 'React', '/images/react.svg'],
  ['https://docs.python.org/3/', 'Python', '/images/docs.svg'],
  ['https://developer.mozilla.org/', 'MDN Web Docs', '/images/code.svg'],
];

const newTab = { target: '_blank', rel: 'noreferrer' };

function StatusCodes() {
  const [result, setResult] = useState('Choose a code.');

  async function check(code) {
    try {
      // The browser follows a 301 by itself, so the final answer is 200 from another address
      const response = await fetch(`/api/status/${code}`);
      const moved = response.redirected ? ` after moving to ${new URL(response.url).pathname}` : '';
      setResult(`Asked for ${code}: the answer is ${response.status}${moved}.`);
    } catch {
      setResult('The server cannot be reached.');
    }
  }

  return (
    <>
      <div className="actions">
        {[200, 301, 404, 500].map((code) => <button key={code} onClick={() => check(code)}>{code}</button>)}
      </div>
      <p role="status">{result}</p>
    </>
  );
}

const TABS = [
  {
    title: 'Working links',
    content: (
      <ul>
        {WORKING.map(([href, name]) => <li key={href}><a href={href} {...newTab}>{name}</a></li>)}
      </ul>
    ),
  },
  {
    title: 'Broken links',
    content: (
      <>
        <p>These links do not work, on purpose.</p>
        <ul>
          <li><a href="/api/status/404" {...newTab}>Page that does not exist</a></li>
          <li><a href="https://broken-link.invalid/" {...newTab}>Site that does not exist</a></li>
        </ul>
      </>
    ),
  },
  {
    title: 'Image links',
    content: (
      <div className="actions">
        {WORKING.map(([href, name, image]) => (
          <a key={href} href={href} {...newTab}><img src={image} alt={name} width="64" height="64" /></a>
        ))}
      </div>
    ),
  },
  { title: 'Status codes', content: <StatusCodes /> },
];

export default function Links() {
  return (
    <>
      <h1>Links</h1>
      <Tabs tabs={TABS} />
    </>
  );
}
