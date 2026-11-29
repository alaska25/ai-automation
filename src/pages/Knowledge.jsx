import { useState } from 'react';
import api, { errMsg } from '../api.js';

export default function Knowledge({ docs, onChange, onError }) {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');

  const add = async (e) => {
    e.preventDefault();
    try {
      await api.post('/knowledge', { title, content });
      setTitle('');
      setContent('');
      onChange();
    } catch (err) {
      onError(errMsg(err));
    }
  };
  const del = async (id) => { await api.delete(`/knowledge/${id}`); onChange(); };

  return (
    <div className="grid">
      <form className="card form" onSubmit={add}>
        <h3>Add knowledge</h3>
        <p className="muted small">FAQs, policies, pricing, brand voice. Automations with "Use my knowledge base" can read this.</p>
        <label>Title<input value={title} onChange={(e) => setTitle(e.target.value)} required /></label>
        <label>Content<textarea rows={8} value={content} onChange={(e) => setContent(e.target.value)} required maxLength={20000} /></label>
        <button className="btn primary">Save</button>
      </form>
      <div>
        {!docs.length && <div className="card muted">Nothing here yet.</div>}
        {docs.map((d) => (
          <div className="card" key={d._id}>
            <div className="bot-head"><h3>{d.title}</h3><button className="btn danger" onClick={() => del(d._id)}>Delete</button></div>
            <pre className="small">{d.content.slice(0, 400)}{d.content.length > 400 ? '…' : ''}</pre>
          </div>
        ))}
      </div>
    </div>
  );
}
