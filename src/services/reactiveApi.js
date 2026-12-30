import { getTransactions } from './transactionApi.js';
import { filterTransactions } from '../app/filters.js';
import { summarize } from '../shared/finance.js';

// A shared seed request prevents duplicate fixture generation on route changes.
let seedPromise;
let rows;

async function data(signal) {
  if (!rows) {
    seedPromise ??= getTransactions().then(result => {
      rows = result;
      return result;
    }).catch(error => {
      seedPromise = undefined;
      throw error;
    });
    await seedPromise;
  }
  signal?.throwIfAborted();
  return rows;
}

// Abort removes the timer; the underlying mock seed request is shared.
function delay(ms, signal) {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) return reject(signal.reason);
    const timer = setTimeout(() => {
      signal?.removeEventListener('abort', cancel);
      resolve();
    }, ms);
    function cancel() {
      clearTimeout(timer);
      signal?.removeEventListener('abort', cancel);
      reject(signal.reason);
    }
    signal?.addEventListener('abort', cancel, { once: true });
  });
}

export async function searchTransactions(filters, signal) {
  const records = await data(signal);
  await delay(350, signal);
  if (filters.fail) throw new Error('Simulated API error. Please retry.');
  const filtered = filterTransactions(records, filters);
  const months = [...new Set(records.map(row => row.date.slice(0, 7)))].sort().reverse();
  return { rows: filtered, total: records.length, months };
}

export async function getTransaction(id, signal) {
  const records = await data(signal);
  await delay(250, signal);
  const row = records.find(t => String(t.id) === String(id));
  if (!row) throw new Error('Transaction not found.');
  return row;
}

export async function getSummary(selectedMonth, signal) {
  const records = await data(signal);
  await delay(250, signal);
  return { summary: summarize(records, selectedMonth), count: records.length };
}

export async function getReport(signal) {
  const records = await data(signal);
  await delay(300, signal);
  const months = [...new Set(records.map(t => t.date.slice(0, 7)))].sort().reverse();
  return months.map(month => ({ month, ...summarize(records, month) }));
}

export async function addTransaction(row, signal, authorize) {
  await data(signal);
  await delay(250, signal);
  authorize();
  const result = { ...row, id: crypto.randomUUID() };
  rows = [...rows, result];
  return result;
}

export async function deleteTransaction(id, signal, authorize) {
  await data(signal);
  await delay(250, signal);
  authorize();
  // Read the current array, not the snapshot before the delay.
  if (!rows.some(t => String(t.id) === String(id))) throw new Error('Transaction not found.');
  rows = rows.filter(t => String(t.id) !== String(id));
  return id;
}
