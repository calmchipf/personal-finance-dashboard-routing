import { Link, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { roles } from './permissions.js';

export default function Forbidden() {
  const role = useSelector(state => state.session.role);
  const { state } = useLocation();
  return <section>
    <h2>403 — Access denied</h2>
    <p>The {roles[role]} role does not have permission to open {state?.from || 'this module'}.</p>
    <p>Choose a permitted role or return to the dashboard.</p>
    {state?.from && <p><Link to={state.from}>Try requested page again</Link></p>}
    <Link to="/dashboard">Return to dashboard</Link>
  </section>;
}
