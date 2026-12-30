import { memo, useState } from 'react';
import { Link } from 'react-router-dom';
import { money } from '../shared/finance.js';

const ROW_HEIGHT = 40;
const VIEWPORT_HEIGHT = 520;
const BUFFER = 5;

const TransactionRow = memo(function TransactionRow({ row, index, search }) {
  return <tr data-transaction-row aria-rowindex={index + 2}>
    <td>{row.date}</td>
    <td><Link to={'/transactions/' + encodeURIComponent(row.id) + search}>{row.title}</Link></td>
    <td>{row.category}</td>
    <td>{row.type === 'expense' ? '-' : '+'}{money(row.amount)}</td>
    <td><Link to={'/transactions/' + encodeURIComponent(row.id) + search}>Details</Link></td>
  </tr>;
});

function TransactionTable({ rows, search }) {
  const [scrollTop, setScrollTop] = useState(0);
  const bodyHeight = VIEWPORT_HEIGHT - ROW_HEIGHT;
  const offset = Math.min(scrollTop, Math.max(0, rows.length * ROW_HEIGHT - bodyHeight));
  const start = Math.max(0, Math.floor(offset / ROW_HEIGHT) - BUFFER);
  const end = Math.min(rows.length, Math.ceil((offset + bodyHeight) / ROW_HEIGHT) + BUFFER);
  const top = start * ROW_HEIGHT;
  const bottom = (rows.length - end) * ROW_HEIGHT;
  return <div className="transaction-viewport" onScroll={e => setScrollTop(e.currentTarget.scrollTop)}>
    <table className="transaction-table" aria-rowcount={rows.length + 1}>
      <colgroup><col style={{ width: '17%' }}/><col style={{ width: '27%' }}/><col style={{ width: '20%' }}/><col style={{ width: '23%' }}/><col style={{ width: '13%' }}/></colgroup>
      <thead><tr>{['Date', 'Description', 'Category', 'Amount', 'Action'].map(h => <th key={h}>{h}</th>)}</tr></thead>
      <tbody>
        {top > 0 && <tr className="spacer" aria-hidden="true"><td colSpan={5} style={{ height: top }}/></tr>}
        {rows.slice(start, end).map((row, i) => <TransactionRow key={row.id} row={row} index={start + i} search={search}/>)}
        {bottom > 0 && <tr className="spacer" aria-hidden="true"><td colSpan={5} style={{ height: bottom }}/></tr>}
      </tbody>
    </table>
  </div>;
}

export default memo(TransactionTable);
