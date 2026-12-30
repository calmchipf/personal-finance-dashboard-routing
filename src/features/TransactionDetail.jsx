import { useDispatch, useSelector } from 'react-redux';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { useState } from 'react';
import { fetchTransaction, removeTransaction } from '../app/store.js';
import { useRequest } from '../app/useRequest.js';
import { can } from '../app/permissions.js';
import { money } from '../shared/finance.js';
import RequestState from '../shared/RequestState.jsx';

export default function TransactionDetail() {
  const { transactionId } = useParams();
  const { search } = useLocation();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const role = useSelector(state => state.session.role);
  const { detail, revision } = useSelector(state => state.transactions);
  const retry = useRequest(fetchTransaction, transactionId, revision);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState('');
  const status = detail.key === transactionId ? detail.status : 'loading';
  const back = '/transactions' + search;
  async function remove() {
    setDeleting(true);
    setError('');
    try {
      await dispatch(removeTransaction(transactionId)).unwrap();
      navigate(back, { replace: true });
    } catch (reason) {
      setError(reason.message || 'Delete failed.');
      setDeleting(false);
    }
  }
  const t = detail.data;
  return <>
    <p><Link to={back}>Back to filtered transactions</Link></p>
    <h3>Transaction details</h3>
    <RequestState status={status} error={detail.error} onRetry={retry}>
      {t && <div className="detail">
        <dl><dt>ID</dt><dd>{t.id}</dd><dt>Description</dt><dd>{t.title}</dd><dt>Date</dt><dd>{t.date}</dd>
          <dt>Type</dt><dd>{t.type}</dd><dt>Category</dt><dd>{t.category}</dd><dt>Amount</dt><dd>{money(t.amount)}</dd></dl>
        {can(role, 'delete') && <button disabled={deleting} onClick={remove}>{deleting ? 'Deleting...' : 'Delete transaction'}</button>}
        {error && <p role="alert">{error}</p>}
      </div>}
    </RequestState>
  </>;
}
