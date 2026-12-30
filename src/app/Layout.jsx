import { useDispatch, useSelector } from 'react-redux';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { can, roles } from './permissions.js';
import { setRole } from './store.js';

export default function Layout() {
  const role = useSelector(state => state.session.role);
  const theme = useSelector(state => state.settings.theme);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  return <div className={'app ' + theme}>
    <main>
      <header>
        <h1>Personal Finance</h1>
        <div className="session">
          <label>Current role
            <select aria-label="Current role" value={role || ''} onChange={e => dispatch(setRole(e.target.value))}>
              {Object.entries(roles).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
            </select>
          </label>
          <button onClick={() => { dispatch(setRole(null)); navigate('/login', { replace: true }); }}>Sign out</button>
        </div>
      </header>
      <nav aria-label="Main navigation">
        <NavLink to="/dashboard">Dashboard</NavLink>
        <NavLink to="/transactions">Transactions</NavLink>
        {can(role, 'reports') && <NavLink to="/reports">Reports</NavLink>}
        {can(role, 'settings') && <NavLink to="/settings">Settings</NavLink>}
      </nav>
      <Outlet />
    </main>
  </div>;
}
