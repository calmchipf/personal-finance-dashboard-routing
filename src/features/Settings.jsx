import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { saveSettings } from '../app/store.js';

export default function Settings() {
  const settings = useSelector(state => state.settings);
  const dispatch = useDispatch();
  const [saved, setSaved] = useState(false);
  function submit(event) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const budget = Number(data.get('budget'));
    if (!Number.isSafeInteger(budget) || budget <= 0) return;
    dispatch(saveSettings({ budget, theme: data.get('theme') }));
    setSaved(true);
  }
  return <section>
    <h2>Settings</h2>
    <form onSubmit={submit} onChange={() => setSaved(false)}>
      <label>Monthly budget (KZT)<input name="budget" type="number" min="1" step="1" required defaultValue={settings.budget}/></label>
      <label>Theme<select aria-label="Theme" name="theme" defaultValue={settings.theme}><option value="light">Light</option><option value="dark">Dark</option></select></label>
      <button>Save settings</button>
    </form>
    {saved && <p role="status">Settings applied.</p>}
  </section>;
}
