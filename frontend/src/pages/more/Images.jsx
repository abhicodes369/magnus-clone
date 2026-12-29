import { useEffect, useState } from 'react';
import { api } from '../../api.js';
import Dialog from '../../components/Dialog.jsx';

const showSize = (bytes) => (bytes < 1024 * 1024 ? `${Math.ceil(bytes / 1024)} KB` : `${(bytes / 1024 / 1024).toFixed(1)} MB`);

export default function Images() {
  const [images, setImages] = useState(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);
  const [toDelete, setToDelete] = useState(null);

  useEffect(() => {
    api('/images').then(setImages, (e) => setError(e.message));
  }, []);

  async function onUpload(event) {
    event.preventDefault();
    const form = event.currentTarget;
    setBusy(true);
    setError('');
    setNotice('');
    try {
      const image = await api('/images', { method: 'POST', body: new FormData(form) });
      setImages((old) => [image, ...(old ?? [])]);
      setNotice(`${image.name} was uploaded.`);
      form.reset();
    } catch (e) {
      setError(e.message);
    }
    setBusy(false);
  }

  async function onDelete() {
    setBusy(true);
    setError('');
    setNotice('');
    try {
      await api(`/images/${toDelete.id}`, { method: 'DELETE' });
      setImages((old) => old.filter((image) => image.id !== toDelete.id));
      setNotice(`${toDelete.name} was deleted.`);
    } catch (e) {
      setError(e.message);
    }
    setBusy(false);
    setToDelete(null);
  }

  return (
    <>
      <h1>Images</h1>
      <form className="card search" onSubmit={onUpload}>
        <label>
          Image (JPG, PNG, GIF or WEBP, up to 5 MB)
          <input type="file" name="file" accept="image/jpeg,image/png,image/gif,image/webp" required />
        </label>
        <label>
          Name (optional)
          <input name="name" maxLength={90} />
        </label>
        <button className="primary" disabled={busy}>Upload</button>
      </form>

      {notice && <p className="message success" role="status">{notice}</p>}
      {error && <p className="message error" role="alert">{error}</p>}
      {!images && !error && <p>Loading...</p>}
      {images?.length === 0 && <p>No images yet.</p>}

      <ul className="gallery">
        {images?.map((image) => (
          <li key={image.id} className="card">
            <img src={`/api/images/${image.id}/file`} alt={image.name} />
            <p>{image.name} ({showSize(image.size)})</p>
            <div className="actions">
              <a className="button" href={`/api/images/${image.id}/file?download=true`}>Download</a>
              <button className="danger" aria-label={`Delete ${image.name}`} onClick={() => setToDelete(image)}>Delete</button>
            </div>
          </li>
        ))}
      </ul>

      {toDelete && (
        <Dialog title="Delete image?" onClose={() => setToDelete(null)}>
          <p>{toDelete.name} will be deleted permanently.</p>
          <div className="actions">
            <button autoFocus onClick={() => setToDelete(null)}>Cancel</button>
            <button className="danger" disabled={busy} onClick={onDelete}>Delete</button>
          </div>
        </Dialog>
      )}
    </>
  );
}
