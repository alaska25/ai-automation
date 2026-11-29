import { useState } from 'react';
import api, { errMsg } from '../api.js';

export default function Connections({ connections, onChange, onError }) {
  const [form, setForm] = useState({ label: '', pageId: '', accessToken: '' });
  const [busy, setBusy] = useState(false);
  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const add = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      await api.post('/connections/facebook', form);
      setForm({ label: '', pageId: '', accessToken: '' });
      onChange();
    } catch (err) {
      onError(errMsg(err));
    } finally {
      setBusy(false);
    }
  };
  const del = async (id) => {
    try { await api.delete(`/connections/${id}`); onChange(); } catch (err) { onError(errMsg(err)); }
  };

  return (
    <div className="grid">
      <form className="card form" onSubmit={add}>
        <h3>Connect a Facebook Page</h3>
        <p className="muted small">
          Create an app at developers.facebook.com, then in the Graph API Explorer pick your Page and request
          <code> pages_show_list</code>, <code>pages_manage_posts</code>, <code>pages_manage_metadata</code> and
          <code> pages_read_engagement</code>. Copy the <b>Page ID</b> and <b>Page access token</b> here.
          The token is encrypted on the server and never shown again.
        </p>
        <label>Label<input name="label" value={form.label} onChange={change} placeholder="My business Page" required /></label>
        <label>Page ID<input name="pageId" value={form.pageId} onChange={change} required /></label>
        <label>Page access token<input name="accessToken" type="password" value={form.accessToken} onChange={change} required autoComplete="off" /></label>
        <button className="btn primary" disabled={busy}>{busy ? 'Verifying...' : 'Verify & save'}</button>
      </form>
      <div>
        {!connections.length && <div className="card muted">No connections yet.</div>}
        {connections.map((c) => (
          <div className="card" key={c._id}>
            <div className="bot-head">
              <div><h3>{c.label}</h3><span className="muted small">Facebook · {c.pageName} · ID {c.pageId}</span></div>
              <button className="btn danger" onClick={() => del(c._id)}>Remove</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
