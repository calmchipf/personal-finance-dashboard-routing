import { useState } from 'react';
import { useDispatch } from 'react-redux';
import { useLocation, useNavigate } from 'react-router-dom';
import { roles } from './permissions.js';
import { setRole } from './store.js';

export default function Login() {
  const [role, chooseRole] = useState('user');
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from;
  function submit(event) {
    event.preventDefault();
    dispatch(setRole(role));
    navigate(typeof from === 'string' && from.startsWith('/') && !from.startsWith('//') ? from : '/dashboard',
      { replace: true });
  }
  return <div className="app"><main>
    <h1>Personal Finance</h1>
    <h2>Demo sign in</h2>
    <p>Select a role to demonstrate access permissions. This local mock application does not authenticate real users.</p>
    <form onSubmit={submit}>
      <label>Role<select aria-label="Role" value={role} onChange={e => chooseRole(e.target.value)}>
        {Object.entries(roles).map(([id, label]) => <option value={id} key={id}>{label}</option>)}
      </select></label>
      <button>Sign in</button>
    </form>
  </main></div>;
}
