import { useState } from 'react';
import Login from './pages/Login.jsx';
import Dashboard from './pages/Dashboard.jsx';

export default function App() {
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem('aihub_user') || 'null'));
  const handleAuth = (u) => {
    localStorage.setItem('aihub_user', JSON.stringify(u));
    setUser(u);
  };
  const logout = () => {
    localStorage.removeItem('aihub_user');
    setUser(null);
  };
  return user ? <Dashboard user={user} onLogout={logout} /> : <Login onAuth={handleAuth} />;
}
