import Tabs from '../../components/Tabs.jsx';

const KINDS = ['primary', 'success', 'warning', 'danger'];
const title = (word) => word[0].toUpperCase() + word.slice(1);

const TABS = [
  {
    title: 'Links',
    content: <div className="actions">{KINDS.map((kind) => <a key={kind} href="#top" className={`text-${kind}`}>{title(kind)}</a>)}</div>,
  },
  {
    title: 'Labels',
    content: <div className="actions">{KINDS.map((kind) => <span key={kind} className={`badge ${kind}`}>{title(kind)}</span>)}</div>,
  },
  {
    title: 'Buttons',
    content: (
      <div className="actions">
        {KINDS.map((kind) => <button key={kind} className={kind}>{title(kind)}</button>)}
        <button disabled>Disabled</button>
      </div>
    ),
  },
  {
    title: 'Alerts',
    content: (
      <>
        <p className="message success">Success: the work was saved.</p>
        <p className="message warning">Warning: the session ends soon.</p>
        <p className="message error">Error: the work was not saved.</p>
      </>
    ),
  },
  {
    title: 'Progress bars',
    content: [25, 50, 75, 100].map((value) => (
      <label key={value}>
        {value}%
        <progress max="100" value={value} />
      </label>
    )),
  },
];

export default function CssProperties() {
  return (
    <>
      <h1>CSS Properties</h1>
      <Tabs tabs={TABS} />
    </>
  );
}
