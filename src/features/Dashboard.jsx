import { useState } from 'react';
import { useSelector } from 'react-redux';
import { fetchSummary } from '../app/store.js';
import { useRequest } from '../app/useRequest.js';
import { month, money } from '../shared/finance.js';
import RequestState from '../shared/RequestState.jsx';

export default function Dashboard() {
  const [selectedMonth, setMonth] = useState(month);
  const budget = useSelector(state => state.settings.budget);
  const summary = useSelector(state => state.transactions.summary);
  const revision = useSelector(state => state.transactions.revision);
  const retry = useRequest(fetchSummary, selectedMonth, revision);
  const status = summary.key === selectedMonth ? summary.status : 'loading';
  const s = summary.data?.summary;
  return <section>
    <h2>Dashboard</h2>
    <label>Month <input type="month" value={selectedMonth} onChange={e => setMonth(e.target.value || month())} /></label>
    <RequestState status={status} error={summary.error} onRetry={retry}>
      {s && <>
        <div className="stats">
          { [['Income', s.income], ['Expenses', s.spending], ['Balance', s.balance]].map(([name, value]) =>
            <div key={name}><h3>{name}</h3><p>{money(value)}</p></div>) }
        </div>
        <h3>Monthly budget</h3>
        <p>{money(s.spending)} / {money(budget)} ({Math.round(s.spending / budget * 100)}%)</p>
        <progress value={Math.min(s.spending, budget)} max={budget} />
        {s.spending > budget && <p>Budget exceeded by {money(s.spending - budget)}</p>}
        <h3>Expenses by category</h3>
        {s.categories.map(c => <div key={c.name}>
          <p>{c.name}: {money(c.amount)}</p>
          <progress aria-label={c.name} value={c.amount} max={s.spending || 1} />
        </div>)}
      </>}
    </RequestState>
  </section>;
}
