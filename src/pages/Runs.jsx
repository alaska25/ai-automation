import { Fragment, useState } from 'react';
import api, { errMsg } from '../api.js';

function Pending({ run, onChange, onError }) {
  const [text, setText] = useState(run.output);
  const [busy, setBusy] = useState(false);

  const post = async () => {
    if (!window.confirm('Publish this to your Facebook Page now?')) return;
    setBusy(true);
    try { await api.post(`/runs/${run._id}/post`, { text }); onChange(); } catch (e) { onError(errMsg(e)); } finally { setBusy(false); }
  };
  const discard = async () => {
    try { await api.post(`/runs/${run._id}/discard`); onChange(); } catch (e) { onError(errMsg(e)); }
  };

  return (
    <div className="output">
      <b className="small muted">DRAFT: EDIT, THEN APPROVE</b>
      <textarea rows={6} value={text} onChange={(e) => setText(e.target.value)} />
      <div className="actions">
        <button className="btn primary" onClick={post} disabled={busy}>{busy ? 'Posting...' : 'Approve & post to Facebook'}</button>
        <button className="btn" onClick={discard}>Discard</button>
      </div>
    </div>
  );
}

export default function Runs({ runs, onChange, onError }) {
  const [open, setOpen] = useState(null);
  if (!runs.length) return <div className="card muted">No runs yet.</div>;
  return (
    <div className="card table-wrap">
      <table>
        <thead><tr><th>Time</th><th>Automation</th><th>Source</th><th>Status</th><th>Delivery</th></tr></thead>
        <tbody>
          {runs.map((r) => {
            const pending = !!r.pendingPost?.connection;
            return (
              <Fragment key={r._id}>
                <tr className="clickable" onClick={() => setOpen(open === r._id ? null : r._id)}>
                  <td>{new Date(r.createdAt).toLocaleString()}</td>
                  <td>{r.automation?.name || '(deleted)'}</td>
                  <td>{r.source}</td>
                  <td className={r.status === 'ok' ? 'up' : 'down'}>{r.status}</td>
                  <td>{pending ? <span className="pill on">needs approval</span> : r.delivery || '—'}</td>
                </tr>
                {(open === r._id || pending) && (
                  <tr>
                    <td colSpan="5">
                      {r.input && <><b className="small muted">INPUT</b><pre>{r.input}</pre></>}
                      {pending ? (
                        <Pending run={r} onChange={onChange} onError={onError} />
                      ) : (
                        <>
                          <b className="small muted">{r.status === 'ok' ? 'OUTPUT' : 'ERROR'}</b>
                          <pre>{r.status === 'ok' ? r.output : r.error}</pre>
                        </>
                      )}
                    </td>
                  </tr>
                )}
              </Fragment>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
