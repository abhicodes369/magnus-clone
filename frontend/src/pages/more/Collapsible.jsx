import Tabs from '../../components/Tabs.jsx';

const SECTIONS = [
  ['Set a goal', 'Write down what you want to be able to do, and by when.'],
  ['Remove distractions', 'Keep one hour a day free for practice, with the phone away.'],
  ['Ask for feedback', 'Show your work to someone who knows the subject.'],
];

/** The browser keeps only one <details> open when all of them have the same name. */
const Sections = ({ name }) =>
  SECTIONS.map(([title, text]) => (
    <details key={title} name={name} className="collapse">
      <summary>{title}</summary>
      <p>{text}</p>
    </details>
  ));

export default function Collapsible() {
  return (
    <>
      <h1>Collapsible Content</h1>
      <Tabs
        tabs={[
          { title: 'One at a time', content: <Sections name="single" /> },
          { title: 'Many at a time', content: <Sections /> },
        ]}
      />
    </>
  );
}
