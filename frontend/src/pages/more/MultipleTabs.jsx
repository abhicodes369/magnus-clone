import Tabs from '../../components/Tabs.jsx';

const TABS = [
  {
    title: 'Learn',
    content: <p>Choose one technology and learn its basics before you add another one.</p>,
  },
  {
    title: 'Practise',
    content: (
      <label>
        What will you practise today?
        <input />
      </label>
    ),
  },
  {
    title: 'Build',
    content: (
      <ol>
        <li>Pick a small project.</li>
        <li>Finish it and test it.</li>
        <li>Share the code.</li>
      </ol>
    ),
  },
];

export default function MultipleTabs() {
  return (
    <>
      <h1>Multiple Tabs</h1>
      <Tabs tabs={TABS} />
    </>
  );
}
