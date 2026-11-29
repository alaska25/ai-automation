import { useState } from 'react';

export const CATEGORY_LABELS = {
  social: 'Social media',
  customer_service: 'Customer service',
  email: 'Email',
  workflow: 'Business workflow',
  report: 'Data & reports',
  content: 'Content production',
};

const blank = {
  name: '', category: 'content', system: 'You are a helpful business assistant.',
  prompt: 'Write about:\n\n{{input}}', useKnowledge: false,
  trigger: { type: 'manual', cron: '' }, delivery: { type: 'none', to: '', url: '', connection: '', requireApproval: true },
};

export default function AutomationForm({ initial, connections = [], onSave, onCancel }) {
  const [f, setF] = useState({ ...blank, ...initial, trigger: { ...blank.trigger, ...initial?.trigger }, delivery: { ...blank.delivery, ...initial?.delivery } });
  const set = (k, v) => setF({ ...f, [k]: v });
  const setT = (k, v) => setF({ ...f, trigger: { ...f.trigger, [k]: v } });
  const setD = (k, v) => setF({ ...f, delivery: { ...f.delivery, [k]: v } });

  const submit = (e) => {
    e.preventDefault();
    const { name, category, system, prompt, useKnowledge, trigger, delivery } = f;
    const d = { ...delivery, connection: delivery.connection || undefined };
    if (d.type === 'facebook' && trigger.type === 'webhook') d.requireApproval = true;
    onSave({ name, category, system, prompt, useKnowledge, trigger, delivery: d });
  };

  return (
    <form className="card form" onSubmit={submit}>
      <h3>{initial?._id ? 'Edit automation' : 'New automation'}</h3>
      <label>Name<input value={f.name} onChange={(e) => set('name', e.target.value)} required /></label>
      <label>Category
        <select value={f.category} onChange={(e) => set('category', e.target.value)}>
          {Object.entries(CATEGORY_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
      </label>
      <label>AI role / rules (system prompt)<textarea rows={3} value={f.system} onChange={(e) => set('system', e.target.value)} /></label>
      <label>Task prompt
        <textarea rows={6} value={f.prompt} onChange={(e) => set('prompt', e.target.value)} required />
      </label>
      <p className="muted small">Placeholders: <code>{'{{input}}'}</code> text given at run time, <code>{'{{date}}'}</code> today, <code>{'{{knowledge}}'}</code> your knowledge base.</p>
      <label className="check"><input type="checkbox" checked={f.useKnowledge} onChange={(e) => set('useKnowledge', e.target.checked)} /> Use my knowledge base</label>

      <div className="row">
        <label>Trigger
          <select value={f.trigger.type} onChange={(e) => setT('type', e.target.value)}>
            <option value="manual">Manual (run button)</option>
            <option value="schedule">Schedule (cron)</option>
            <option value="webhook">Webhook (other apps call it)</option>
          </select>
        </label>
        {f.trigger.type === 'schedule' && (
          <label>Cron<input value={f.trigger.cron} onChange={(e) => setT('cron', e.target.value)} placeholder="0 9 * * 1-5" required /></label>
        )}
      </div>

      <div className="row">
        <label>Send result to
          <select value={f.delivery.type} onChange={(e) => setD('type', e.target.value)}>
            <option value="none">Just save it here</option>
            <option value="email">Email</option>
            <option value="webhook">Webhook URL (Zapier, Make, Slack...)</option>
            <option value="facebook">Facebook Page post</option>
          </select>
        </label>
        {f.delivery.type === 'email' && <label>Email<input type="email" value={f.delivery.to} onChange={(e) => setD('to', e.target.value)} required /></label>}
        {f.delivery.type === 'facebook' && (
          <label>Facebook Page
            <select value={f.delivery.connection || ''} onChange={(e) => setD('connection', e.target.value)} required>
              <option value="">{connections.length ? 'Choose a Page...' : 'No Pages: add one in Connections'}</option>
              {connections.map((c) => <option key={c._id} value={c._id}>{c.label} ({c.pageName})</option>)}
            </select>
          </label>
        )}
        {f.delivery.type === 'webhook' && <label>URL<input type="url" value={f.delivery.url} onChange={(e) => setD('url', e.target.value)} required /></label>}
      </div>

      {f.delivery.type === 'facebook' && (
        <label className="check">
          <input type="checkbox" checked={f.delivery.requireApproval || f.trigger.type === 'webhook'} disabled={f.trigger.type === 'webhook'}
            onChange={(e) => setD('requireApproval', e.target.checked)} />
          Require my approval before posting (always on for webhook triggers)
        </label>
      )}

      <div className="actions">
        <button className="btn primary">Save</button>
        <button type="button" className="btn" onClick={onCancel}>Cancel</button>
      </div>
    </form>
  );
}
