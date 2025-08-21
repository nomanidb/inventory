import { useEffect, useState } from 'react';
import api from '../api';

export default function AdminProfile(){
  const [loading, setLoading] = useState(true);
  const [info, setInfo] = useState({ id:0, name:'', email:'' });
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  const [cp, setCp] = useState({ current_password:'', new_password:'', confirm_password:'' });
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPass, setSavingPass] = useState(false);

  useEffect(()=>{
    (async()=>{
      try{
        const {data} = await api.get('/admin/profile_get.php');
        setInfo(data.user || {id:0,name:'',email:''});
      }catch(e){
        setErr(e?.response?.data?.error || 'Failed to load profile');
      }finally{
        setLoading(false);
      }
    })();
  },[]);

  const saveProfile = async (e)=>{
    e.preventDefault(); setMsg(''); setErr(''); setSavingProfile(true);
    try{
      await api.post('/admin/profile_update.php', { name: info.name, email: info.email });
      setMsg('Profile updated.');
    }catch(e){
      setErr(e?.response?.data?.error || 'Update failed');
    }finally{ setSavingProfile(false); }
  };

  const changePassword = async (e)=>{
    e.preventDefault(); setMsg(''); setErr(''); setSavingPass(true);
    try{
      const {data} = await api.post('/admin/change_password.php', cp);
      setMsg('Password changed. Please login again.');
      // force logout since tokens invalidated
      localStorage.removeItem('token');
      setTimeout(()=> window.location.href='/login', 1200);
    }catch(e){
      setErr(e?.response?.data?.error || 'Change password failed');
    }finally{ setSavingPass(false); }
  };

  if (loading) return <div className="container my-4">Loading...</div>;

  return (
    <div className="container my-4" style={{maxWidth:720}}>
      <h4>Admin Profile</h4>
      {msg && <div className="alert alert-success">{msg}</div>}
      {err && <div className="alert alert-danger">{err}</div>}

      <div className="card mb-4">
        <div className="card-body">
          <h5 className="card-title">Update Info</h5>
          <form onSubmit={saveProfile} className="row g-3">
            <div className="col-md-6">
              <label className="form-label">Name</label>
              <input className="form-control" value={info.name} onChange={e=>setInfo({...info, name:e.target.value})}/>
            </div>
            <div className="col-md-6">
              <label className="form-label">Email</label>
              <input type="email" className="form-control" value={info.email} onChange={e=>setInfo({...info, email:e.target.value})}/>
            </div>
            <div className="col-12">
              <button className="btn btn-primary" disabled={savingProfile}>
                {savingProfile? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </form>
        </div>
      </div>

      <div className="card">
        <div className="card-body">
          <h5 className="card-title">Change Password</h5>
          <form onSubmit={changePassword} className="row g-3">
            <div className="col-md-4">
              <label className="form-label">Current Password</label>
              <input type="password" className="form-control"
                     value={cp.current_password}
                     onChange={e=>setCp({...cp, current_password:e.target.value})}/>
            </div>
            <div className="col-md-4">
              <label className="form-label">New Password</label>
              <input type="password" className="form-control"
                     value={cp.new_password}
                     onChange={e=>setCp({...cp, new_password:e.target.value})}/>
            </div>
            <div className="col-md-4">
              <label className="form-label">Confirm New Password</label>
              <input type="password" className="form-control"
                     value={cp.confirm_password}
                     onChange={e=>setCp({...cp, confirm_password:e.target.value})}/>
            </div>
            <div className="col-12">
              <button className="btn btn-warning" disabled={savingPass}>
                {savingPass? 'Updating...' : 'Update Password'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
