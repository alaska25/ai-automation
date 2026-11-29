import { useState } from 'react';
import api, { errMsg } from '../api.js';
import { CATEGORY_LABELS } from '../components/AutomationForm.jsx';

function Card({ a, onChange, onEdit, onError }) {
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState(null);

  const run = async () => {
    setBusy(true);
    setResult(null);
    try {
      const { data } = await api.post(`/automations/${a._id}/run`, { input });
      setResult(data);
      onChange();
    } catch (e) {
      onError(errMsg(e));
    } finally {
      setBusy(false);
    }
  };
  const toggle = async () => { await api.put(`/automations/${a._id}`, { enabled: !a.enabled }); onChange(); };
  const del = async () => { if (window.confirm(`Delete "${a.name}" and its history?`)) { await api.delete(`/automations/${a._id}`); onChange(); } };

  const hook = `${window.location.protocol}//${window.location.hostname}:5001/api/webhooks/${a.webhookToken}`;

  return (
    <div className="card">
      <div className="bot-head">
        <div>
          <h3>{a.name}</h3>
          <span className="muted small">
            {CATEGORY_LABELS[a.category]} · {a.trigger.type === 'schedule' ? `cron ${a.trigger.cron}` : a.trigger.type} · {a.runCount} runs
          </span>
        </div>
        <span className={`pill ${a.enabled ? 'on' : 'off'}`}>{a.enabled ? 'enabled' : 'paused'}</span>
      </div>

      {a.trigger.type === 'webhook' && (
        <p className="small muted">POST text or JSON to: <code className="break">{hook}</code></p>
      )}

      <textarea rows={3} placeholder="Input for this run (e.g. the customer message, topic, or data)..." value={input} onChange={(e) => setInput(e.target.value)} />
      <div className="actions">
        <button className="btn primary" onClick={run} disabled={busy || !a.enabled}>{busy ? 'Running...' : 'Run now'}</button>
        <button className="btn" onClick={toggle}>{a.enabled ? 'Pause' : 'Enable'}</button>
        <button className="btn" onClick={onEdit}>Edit</button>
        <button className="btn danger" onClick={del}>Delete</button>
      </div>

      {result && (
        <div className={`output ${result.status}`}>
          {result.status === 'error' ? `Error: ${result.error}` : result.output}
          {result.delivery && <div className="small muted">{result.delivery}</div>}
        </div>
      )}
    </div>
  );
}

export default function Automations({ automations, onChange, onEdit, onError }) {
  if (!automations.length) return <div className="card muted">No automations yet. Pick one from the Templates tab.</div>;
  return automations.map((a) => <Card key={a._id} a={a} onChange={onChange} onEdit={() => onEdit(a)} onError={onError} />);
}
