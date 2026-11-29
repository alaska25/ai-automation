import { useCallback, useEffect, useState } from 'react';
import api, { errMsg } from '../api.js';
import Templates from './Templates.jsx';
import Automations from './Automations.jsx';
import Runs from './Runs.jsx';
import Knowledge from './Knowledge.jsx';
import Connections from './Connections.jsx';
import AutomationForm from '../components/AutomationForm.jsx';

const TABS = ['Automations', 'Templates', 'Runs', 'Knowledge', 'Connections'];

export default function Dashboard({ user, onLogout }) {
  const [tab, setTab] = useState('Templates');
  const [templates, setTemplates] = useState([]);
  const [automations, setAutomations] = useState([]);
  const [runs, setRuns] = useState([]);
  const [docs, setDocs] = useState([]);
  const [connections, setConnections] = useState([]);
  const [stats, setStats] = useState({ total: 0, failed: 0, success: 0, pending: 0 });
  const [editing, setEditing] = useState(null); // automation/template object being edited
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    try {
      const [t, a, r, k, s, c] = await Promise.all([
        api.get('/automations/templates'), api.get('/automations'), api.get('/runs'),
        api.get('/knowledge'), api.get('/runs/stats'), api.get('/connections'),
      ]);
      setTemplates(t.data); setAutomations(a.data); setRuns(r.data); setDocs(k.data); setStats(s.data); setConnections(c.data);
    } catch (e) {
      if (e.response?.status === 401) onLogout();
      else setError(errMsg(e));
    }
  }, [onLogout]);

  useEffect(() => { load(); }, [load]);

  const save = async (data) => {
    try {
      if (editing?._id) await api.put(`/automations/${editing._id}`, data);
      else await api.post('/automations', data);
      setEditing(null);
      setTab('Automations');
      load();
    } catch (e) {
      setError(errMsg(e));
    }
  };

  return (
    <div className="container">
      <header className="topbar">
        <h2>AI Automation Hub</h2>
        <div><span className="muted">{user.name}</span><button className="btn" onClick={onLogout}>Logout</button></div>
      </header>

      {error && <div className="error" onClick={() => setError('')}>{error}</div>}

      <section className="stats">
        <div className="card stat"><span>Automations</span><b>{automations.length}</b></div>
        <div className="card stat"><span>Total runs</span><b>{stats.total}</b></div>
        <div className="card stat"><span>Successful</span><b className="up">{stats.success}</b></div>
        <div className="card stat"><span>Failed</span><b className="down">{stats.failed}</b></div>
        {stats.pending > 0 && <div className="card stat"><span>Posts awaiting approval</span><b>{stats.pending}</b></div>}
      </section>

      <nav className="tabs">
        {TABS.map((t) => (
          <button key={t} className={`tab ${tab === t && !editing ? 'active' : ''}`} onClick={() => { setEditing(null); setTab(t); load(); }}>{t}</button>
        ))}
        <button className="tab" onClick={() => setEditing({})}>+ Blank</button>
      </nav>

      {editing ? (
        <AutomationForm initial={editing} connections={connections} onSave={save} onCancel={() => setEditing(null)} />
      ) : tab === 'Templates' ? (
        <Templates templates={templates} onUse={(t) => setEditing({ name: t.name, category: t.category, system: t.system, prompt: t.prompt, useKnowledge: !!t.useKnowledge, trigger: t.trigger, delivery: t.delivery })} />
      ) : tab === 'Automations' ? (
        <Automations automations={automations} onChange={load} onEdit={setEditing} onError={setError} />
      ) : tab === 'Runs' ? (
        <Runs runs={runs} onChange={load} onError={setError} />
      ) : tab === 'Knowledge' ? (
        <Knowledge docs={docs} onChange={load} onError={setError} />
      ) : (
        <Connections connections={connections} onChange={load} onError={setError} />
      )}
    </div>
  );
}
