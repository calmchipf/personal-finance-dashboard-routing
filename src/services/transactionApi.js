import { categories } from '../shared/finance.js';

function fixture() {
  let seed = 2026;
  const random = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const pick = items => items[Math.floor(random() * items.length)];
  const descriptions = {
    Housing: ['Rent', 'Utilities'], Food: ['Groceries', 'Lunch'],
    Transport: ['Taxi', 'Bus'], Shopping: ['Clothes', 'Electronics'],
    Other: ['Subscription', 'Other expenses']
  };
  return Array.from({ length: 10000 }, (_, index) => {
    const type = random() < 0.12 ? 'income' : 'expense';
    const category = type === 'income' ? 'Income' : pick(categories);
    const mm = String(1 + Math.floor(random() * 12)).padStart(2, '0');
    const dd = String(1 + Math.floor(random() * 28)).padStart(2, '0');
    return {
      id: String(index + 1), title: type === 'income' ? 'Salary' : pick(descriptions[category]),
      type, category, amount: Math.floor(random() * (type === 'income' ? 360000 : 60000)) + 500,
      date: `2026-${mm}-${dd}`
    };
  });
}

export async function getTransactions(fail = false) {
  await new Promise(resolve => setTimeout(resolve, 700));
  if (fail) throw new Error('Mock API request failed');
  return fixture();
}
