import { useState } from 'react';
import api, { errMsg } from '../api.js';

export default function Login({ onAuth }) {
  const [isRegister, setIsRegister] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const { data } = await api.post(isRegister ? '/auth/register' : '/auth/login', form);
      onAuth(data);
    } catch (err) {
      setError(errMsg(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-wrap">
      <form className="card auth-card" onSubmit={submit}>
        <h1>AI Automation Hub</h1>
        <p className="muted">{isRegister ? 'Create your account' : 'Sign in to continue'}</p>
        {isRegister && <input name="name" placeholder="Name" value={form.name} onChange={change} required />}
        <input name="email" type="email" placeholder="Email" value={form.email} onChange={change} required />
        <input name="password" type="password" placeholder="Password (min 6)" value={form.password} onChange={change} required minLength={6} />
        {error && <div className="error">{error}</div>}
        <button className="btn primary" disabled={loading}>{loading ? '...' : isRegister ? 'Register' : 'Login'}</button>
        <button type="button" className="link" onClick={() => setIsRegister(!isRegister)}>
          {isRegister ? 'Already have an account? Login' : 'No account? Register'}
        </button>
      </form>
    </div>
  );
}
