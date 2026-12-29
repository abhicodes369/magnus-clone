import { Link } from 'react-router-dom';
import { useAuth } from '../auth.jsx';

export default function Home() {
  const { user } = useAuth();
  return (
    <>
      <h1>Welcome, {user.name}</h1>
      <div className="card">
        <p>Add and manage employees, or try the examples in the More menu.</p>
        <p className="actions">
          <Link className="button primary" to="/employees/new">Add employee</Link>
          <Link className="button" to="/employees">Search employees</Link>
        </p>
      </div>
    </>
  );
}
