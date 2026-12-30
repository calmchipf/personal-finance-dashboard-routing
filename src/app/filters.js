const sorts = ['date', 'date-asc', 'amount-desc', 'amount-asc'];
const types = ['all', 'income', 'expense'];

export function parseFilters(params) {
  const month = params.get('month') || 'all';
  const type = params.get('type') || 'all';
  const sort = params.get('sort') || 'date';
  return {
    q: (params.get('q') || '').trim(),
    month: /^\d{4}-(0[1-9]|1[0-2])$/.test(month) ? month : 'all',
    type: types.includes(type) ? type : 'all',
    sort: sorts.includes(sort) ? sort : 'date',
    fail: params.get('fail') === '1'
  };
}

export const filterKey = filters => JSON.stringify(filters);

export function filterTransactions(rows, filters) {
  const query = filters.q.toLowerCase();
  const result = rows.filter(row =>
    (filters.month === 'all' || row.date.startsWith(filters.month)) &&
    (filters.type === 'all' || row.type === filters.type) &&
    (!query || (row.title + ' ' + row.category).toLowerCase().includes(query))
  );
  return result.sort((a, b) => {
    if (filters.sort === 'amount-desc') return b.amount - a.amount;
    if (filters.sort === 'amount-asc') return a.amount - b.amount;
    if (filters.sort === 'date-asc') return a.date.localeCompare(b.date);
    return b.date.localeCompare(a.date);
  });
}
