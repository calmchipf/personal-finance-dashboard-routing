import { useState } from 'react';
import { useDispatch } from 'react-redux';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { addTransaction } from '../app/store.js';
import { categories, month } from '../shared/finance.js';

export default function AddTransaction() {
  const [type, setType] = useState('expense');
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { search } = useLocation();

  async function submit(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const row = {
      title: String(form.get('title')).trim(), amount: Number(form.get('amount')),
      type, category: type === 'income' ? 'Income' : form.get('category'),
      date: form.get('date')
    };
    setPending(true);
    setError('');
    try {
      const newRow = await dispatch(addTransaction(row)).unwrap();
      navigate('/transactions/' + encodeURIComponent(newRow.id) + search, { replace: true });
    } catch (reason) {
      setError(reason.message || 'Could not add transaction.');
      setPending(false);
    }
  }

  return <>
    <h3>New transaction</h3>
    <form onSubmit={submit}>
      <label>Description<input name="title" required/></label>
      <label>Amount (KZT)<input name="amount" type="number" min="1" step="1" required/></label>
      <label>Type<select aria-label="Type" value={type} onChange={e => setType(e.target.value)}>
        <option value="expense">Expense</option><option value="income">Income</option>
      </select></label>
      {type === 'expense' && <label>Category<select aria-label="Category" name="category">
        {categories.map(c => <option key={c}>{c}</option>)}
      </select></label>}
      <label>Date<input name="date" type="date" defaultValue={month() + '-01'} required/></label>
      <button disabled={pending}>{pending ? 'Saving...' : 'Add transaction'}</button>
    </form>
    {error && <p role="alert">{error}</p>}
    <Link to={'/transactions' + search}>Cancel</Link>
  </>;
}
