import { useEffect, useRef } from 'react';

/** Window inside the page. The browser's <dialog> keeps the keyboard inside it and closes it with Esc. */
export default function Dialog({ title, onClose, children }) {
  const ref = useRef(null);

  useEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  return (
    <dialog
      ref={ref}
      aria-label={title}
      onCancel={(event) => {
        event.preventDefault(); // React removes the dialog, not the browser
        onClose();
      }}
    >
      <h2>{title}</h2>
      {children}
    </dialog>
  );
}
