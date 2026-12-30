import { useSelector } from 'react-redux';
import { fetchReport } from '../app/store.js';
import { useRequest } from '../app/useRequest.js';
import { money } from '../shared/finance.js';
import RequestState from '../shared/RequestState.jsx';

export default function Reports() {
  const { report, revision } = useSelector(state => state.transactions);
  const retry = useRequest(fetchReport, undefined, revision);
  return <section>
    <h2>Monthly reports</h2>
    <p>Income, expenses and balance aggregated across the full transaction dataset.</p>
    <RequestState status={report.status} error={report.error} onRetry={retry}>
      <div className="table-wrap"><table>
        <thead><tr>{['Month', 'Income', 'Expenses', 'Balance'].map(h => <th key={h}>{h}</th>)}</tr></thead>
        <tbody>{report.data?.map(r => <tr key={r.month}>
          <td>{r.month}</td><td>{money(r.income)}</td><td>{money(r.spending)}</td><td>{money(r.balance)}</td>
        </tr>)}</tbody>
      </table></div>
    </RequestState>
  </section>;
}
