import test from 'node:test';
import assert from 'node:assert/strict';
import { can } from '../src/app/permissions.js';
import { parseFilters, filterKey, filterTransactions } from '../src/app/filters.js';
import { createAppStore, setRole, fetchTransactions, fetchTransaction, fetchReport, addTransaction, removeTransaction } from '../src/app/store.js';

test('permission matrix and safe URL filters', () => {
  assert.equal(can('user', 'view'), true);
  assert.equal(can('user', 'add'), false);
  assert.equal(can('manager', 'reports'), true);
  assert.equal(can('manager', 'settings'), false);
  assert.equal(can('admin', 'delete'), true);
  assert.equal(can(null, 'view'), false);
  const filters = parseFilters(new URLSearchParams('q=Food&type=expense&month=2026-12&sort=amount-desc'));
  assert.deepEqual(filters, { q: 'Food', type: 'expense', month: '2026-12', sort: 'amount-desc', fail: false });
  const bad = parseFilters(new URLSearchParams('type=bad&month=invalid&sort=bad'));
  assert.equal(bad.type, 'all');
  assert.equal(bad.month, 'all');
  assert.equal(bad.sort, 'date');
  const sample = [
    { title: 'Food', category: 'Food', date: '2026-12-01', type: 'expense', amount: 10 },
    { title: 'Groceries', category: 'Food', date: '2026-12-02', type: 'expense', amount: 15 },
    { title: 'Lunch', category: 'Food', date: '2026-11-02', type: 'expense', amount: 30 }
  ];
  assert.deepEqual(filterTransactions(sample, filters).map(t => t.amount), [15, 10]);
});

test('async lifecycles, cancellation, errors, details and permissions', async () => {
  const store = createAppStore();
  const all = parseFilters(new URLSearchParams());
  const food = parseFilters(new URLSearchParams('q=Food&type=expense'));
  const income = parseFilters(new URLSearchParams('type=income'));
  store.dispatch(setRole('user'));
  const full = store.dispatch(fetchTransactions(all));
  assert.equal(store.getState().transactions.list.status, 'loading');
  await full.unwrap();
  assert.equal(store.getState().transactions.list.status, 'success');
  assert.equal(store.getState().transactions.list.data.total, 10000);
  const old = store.dispatch(fetchTransactions(food));
  const latest = store.dispatch(fetchTransactions(income));
  old.abort();
  await old;
  await latest.unwrap();
  assert.equal(store.getState().transactions.list.key, filterKey(income));
  assert(store.getState().transactions.list.data.rows.every(t => t.type === 'income'));
  // A non-aborted older result must also be ignored after a newer request begins.
  const older = store.dispatch(fetchTransactions(food));
  const newer = store.dispatch(fetchTransactions(income));
  await older.unwrap();
  assert.equal(store.getState().transactions.list.key, filterKey(income));
  await newer.unwrap();
  assert.equal(store.getState().transactions.list.status, 'success');
  await assert.rejects(store.dispatch(fetchTransactions({ ...all, fail: true })).unwrap(), { message: /Simulated API error/ });
  assert.equal(store.getState().transactions.list.status, 'error');
  await store.dispatch(fetchTransactions(all)).unwrap();
  const first = store.getState().transactions.list.data.rows[0];
  assert.equal(String((await store.dispatch(fetchTransaction(first.id)).unwrap()).id), String(first.id));
  await assert.rejects(store.dispatch(fetchTransaction('not-found')).unwrap(), { message: /not found/ });
  const row = { title: 'Test', type: 'expense', category: 'Food', amount: 100, date: '2026-12-01' };
  await assert.rejects(store.dispatch(addTransaction(row)).unwrap(), { message: /Access denied/ });
  await assert.rejects(store.dispatch(fetchReport()).unwrap(), { message: /Access denied/ });
  store.dispatch(setRole('manager'));
  const added = await store.dispatch(addTransaction(row)).unwrap();
  assert.equal((await store.dispatch(fetchReport()).unwrap()).length, 12);
  await assert.rejects(store.dispatch(removeTransaction(added.id)).unwrap(), { message: /Access denied/ });
  store.dispatch(setRole('admin'));
  await store.dispatch(removeTransaction(added.id)).unwrap();
  await assert.rejects(store.dispatch(fetchTransaction(added.id)).unwrap(), { message: /not found/ });
  assert.equal(store.getState().transactions.revision, 2);
  await store.dispatch(fetchTransactions(all)).unwrap();
  assert.equal(store.getState().transactions.list.data.total, 10000);
});
