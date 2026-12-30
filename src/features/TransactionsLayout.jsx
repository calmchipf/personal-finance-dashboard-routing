import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { can } from '../app/permissions.js';

export default function TransactionsLayout() {
  const role = useSelector(state => state.session.role);
  const { search } = useLocation();
  return <section>
    <h2>Transactions</h2>
    <nav aria-label="Transactions navigation" className="subnav">
      <NavLink to={'/transactions' + search} end>All transactions</NavLink>
      {can(role, 'add') && <NavLink to={'/transactions/new' + search}>Add transaction</NavLink>}
    </nav>
    <Outlet />
  </section>;
}
