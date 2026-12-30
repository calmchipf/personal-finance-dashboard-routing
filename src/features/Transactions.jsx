import { useMemo } from 'react';
import { useSelector } from 'react-redux';
import { useLocation, useSearchParams } from 'react-router-dom';
import { fetchTransactions } from '../app/store.js';
import { filterKey, parseFilters } from '../app/filters.js';
import { useRequest } from '../app/useRequest.js';
import RequestState from '../shared/RequestState.jsx';
import TransactionTable from './TransactionTable.jsx';

export default function Transactions() {
  const [params, setParams] = useSearchParams();
  const { search } = useLocation();
  const filters = useMemo(() => parseFilters(params), [params]);
  const key = filterKey(filters);
  const list = useSelector(state => state.transactions.list);
  const revision = useSelector(state => state.transactions.revision);
  const retry = useRequest(fetchTransactions, filters, revision, 300);
  const status = list.key === key ? list.status : 'loading';

  function change(name, value, replace = false) {
    setParams(previous => {
      const next = new URLSearchParams(previous);
      if (!value || ((name === 'month' || name === 'type') && value === 'all') || (name === 'sort' && value === 'date')) next.delete(name);
      else next.set(name, value);
      return next;
    }, { replace });
  }

  function retrySearch() {
    if (filters.fail) change('fail', '', true);
    else retry();
  }

  const months = list.data?.months || [];
  // Retain a direct-link month in the selector even before its data has loaded.
  const monthOptions = [...new Set([...(filters.month === 'all' ? [] : [filters.month]), ...months])].sort().reverse();

  return <>
    <div className="controls">
      <label>Search<input placeholder="Description or category" value={params.get('q') || ''}
        onChange={e => change('q', e.target.value, true)} /></label>
      <label>Month<select aria-label="Month" value={filters.month} onChange={e => change('month', e.target.value)}>
        <option value="all">All months</option>
        {monthOptions.map(m => <option key={m}>{m}</option>)}
      </select></label>
      <label>Type<select aria-label="Type" value={filters.type} onChange={e => change('type', e.target.value)}>
        <option value="all">All</option><option value="income">Income</option><option value="expense">Expense</option>
      </select></label>
      <label>Sort<select aria-label="Sort" value={filters.sort} onChange={e => change('sort', e.target.value)}>
        <option value="date">Latest date</option><option value="date-asc">Oldest date</option>
        <option value="amount-desc">Highest amount</option><option value="amount-asc">Lowest amount</option>
      </select></label>
      <button onClick={() => setParams({})}>Clear filters</button>
      <button onClick={() => change('fail', '1')}>Simulate API error</button>
    </div>
    <RequestState status={status} error={list.error} onRetry={retrySearch}>
      {list.data && <>
        <p role="status">{list.data.rows.length.toLocaleString('en-US')} of {list.data.total.toLocaleString('en-US')} transactions</p>
        {list.data.rows.length ?
          <TransactionTable key={key} rows={list.data.rows} search={search}/> :
          <p>No transactions found.</p>}
      </>}
    </RequestState>
  </>;
}
