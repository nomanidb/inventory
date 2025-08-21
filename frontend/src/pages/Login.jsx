import { useState } from 'react';
import api from '../api';

export default function Login(){
  const [email,setEmail] = useState('');
  const [password,setPassword] = useState('');
  const [err,setErr] = useState('');
  const [loading,setLoading] = useState(false);

  const doLogin = async () => {
    setErr('');
    setLoading(true);
    console.log('[Login] clicking sign-in with', email);
    try{
      const res = await api.post('/auth/login.php', { email, password });
      console.log('[Login] response:', res.data);
      const token = res?.data?.token;
      if(!token){
        setErr('Login OK but token missing/invalid. Check backend response.');
        setLoading(false);
        return;
      }
      localStorage.setItem('token', token);
      window.location.replace('/'); // hard redirect
    }catch(ex){
      console.log('[Login] error:', ex?.response?.data || ex.message);
      setErr(ex?.response?.data?.error || 'Login failed');
      setLoading(false);
    }
  };

  return (
    <div className="container mt-5" style={{maxWidth:420}}>
      <h3 className="mb-3 text-center">Login</h3>
      {err && <div className="alert alert-danger">{err}</div>}

      {/* ফর্ম ব্যবহার করলেও onSubmit ছাড়ছি—বাটনের onClick-এ লগইন হবে */}
      <div>
        <div className="form-group mb-2">
          <label>Email</label>
          <input className="form-control" value={email}
                 onChange={e=>setEmail(e.target.value)} />
        </div>
        <div className="form-group mb-3">
          <label>Password</label>
          <input type="password" className="form-control" value={password}
                 onChange={e=>setPassword(e.target.value)} />
        </div>
        <button
          className="btn btn-primary w-100"
          onClick={doLogin}
          disabled={loading}
        >
          {loading ? 'Signing in...' : 'Sign in'}
        </button>
      </div>
    </div>
  );
}
