import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { api } from '../../api.js';
import Dialog from '../../components/Dialog.jsx';

const COLUMNS = [
  ['first_name', 'First name'],
  ['last_name', 'Last name'],
  ['mobile', 'Mobile'],
  ['email', 'Email'],
  ['birth_date', 'Birth date'],
  ['country', 'Country'],
  ['city', 'City'],
];

/** 1995-05-20 becomes 20/05/1995 */
const showDate = (value) => (value ? value.split('-').reverse().join('/') : '');

export default function EmployeeSearch() {
  // The search is kept in the address, so Back, refresh and bookmarks work
  const [params, setParams] = useSearchParams();
  const location = useLocation();
  const navigate = useNavigate();
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState(location.state?.notice ?? '');
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [reload, setReload] = useState(0);

  const query = params.toString();
  const sort = params.get('sort');
  const direction = params.get('direction');

  useEffect(() => {
    // Cancels the old request, so a slow old answer cannot replace a new one
    const controller = new AbortController();
    api(`/employees?${query}`, { signal: controller.signal }).then(
      (data) => {
        setResult(data);
        setError('');
      },
      (e) => e.name !== 'AbortError' && setError(e.message),
    );
    return () => controller.abort();
  }, [query, reload]);

  useEffect(() => {
    // Removes the "was added" message from the history, so that a refresh does not show it again
    if (location.state?.notice) navigate(location.pathname + location.search, { replace: true, state: null });
  }, [location, navigate]);

  /** Changes some values of the address. Empty values are removed. */
  function change(values) {
    const next = new URLSearchParams(params);
    for (const [key, value] of Object.entries(values)) {
      if (value) next.set(key, value);
      else next.delete(key);
    }
    setParams(next);
    setNotice('');
  }

  function onSearch(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    change({ name: form.get('name').trim(), mobile: form.get('mobile').trim(), page: '' });
  }

  async function onDelete() {
    setDeleting(true);
    try {
      await api(`/employees/${toDelete.id}`, { method: 'DELETE' });
      setNotice(`${toDelete.first_name} ${toDelete.last_name} was deleted.`);
      setError('');
    } catch (e) {
      setNotice('');
      setError(e.message);
    }
    setDeleting(false);
    setToDelete(null);
    setReload((count) => count + 1);
  }

  return (
    <>
      <div className="heading">
        <h1>Employees</h1>
        <Link className="button primary" to="/employees/new">Add employee</Link>
      </div>

      {/* The key fills the boxes again when the address changes */}
      <form key={query} className="card search" onSubmit={onSearch} role="search">
        <label>
          Name
          <input name="name" defaultValue={params.get('name') ?? ''} />
        </label>
        <label>
          Mobile
          <input name="mobile" inputMode="numeric" defaultValue={params.get('mobile') ?? ''} />
        </label>
        <button className="primary">Search</button>
        <button type="button" onClick={() => { setParams({}); setNotice(''); }}>Clear</button>
      </form>

      {notice && <p className="message success" role="status">{notice}</p>}
      {error && <p className="message error" role="alert">{error}</p>}
      {!result && !error && <p>Loading...</p>}

      {result && (
        <div className="card">
          <div className="table">
            <table>
              <thead>
                <tr>
                  {COLUMNS.map(([key, label]) => {
                    const active = sort === key;
                    const next = active && direction === 'asc' ? 'desc' : 'asc';
                    return (
                      <th key={key} aria-sort={active ? (direction === 'asc' ? 'ascending' : 'descending') : undefined}>
                        <button onClick={() => change({ sort: key, direction: next, page: '' })}>
                          {label} {active && (direction === 'asc' ? '▲' : '▼')}
                        </button>
                      </th>
                    );
                  })}
                  <th>Gender</th>
                  <th>Skills</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {result.items.map((employee) => (
                  <tr key={employee.id}>
                    <td>{employee.first_name}</td>
                    <td>{employee.last_name}</td>
                    <td>{employee.mobile}</td>
                    <td>{employee.email}</td>
                    <td>{showDate(employee.birth_date)}</td>
                    <td>{employee.country?.name}</td>
                    <td>{employee.city?.name ?? employee.other_city}</td>
                    <td>{employee.gender}</td>
                    <td className="skills">{employee.skills.map((skill) => skill.name).join(', ')}</td>
                    <td className="row-actions">
                      <Link
                        className="button"
                        to={`/employees/${employee.id}/edit`}
                        state={{ back: location.search }}
                        aria-label={`Edit ${employee.first_name} ${employee.last_name}`}
                      >
                        Edit
                      </Link>
                      <button
                        className="danger"
                        onClick={() => setToDelete(employee)}
                        aria-label={`Delete ${employee.first_name} ${employee.last_name}`}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {result.total === 0 && <p>No employees match this search.</p>}
          <div className="pages">
            <button disabled={result.page === 1} onClick={() => change({ page: '1' })}>First</button>
            <button disabled={result.page === 1} onClick={() => change({ page: String(result.page - 1) })}>Previous</button>
            <span>Page {result.page} of {result.pages} ({result.total} {result.total === 1 ? 'employee' : 'employees'})</span>
            <button disabled={result.page === result.pages} onClick={() => change({ page: String(result.page + 1) })}>Next</button>
            <button disabled={result.page === result.pages} onClick={() => change({ page: String(result.pages) })}>Last</button>
          </div>
        </div>
      )}

      {toDelete && (
        <Dialog title="Delete employee?" onClose={() => setToDelete(null)}>
          <p>{toDelete.first_name} {toDelete.last_name} will be deleted permanently.</p>
          <div className="actions">
            <button autoFocus onClick={() => setToDelete(null)}>Cancel</button>
            <button className="danger" disabled={deleting} onClick={onDelete}>Delete</button>
          </div>
        </Dialog>
      )}
    </>
  );
}
