import { useEffect, useState } from 'react';
import api from '../api';

export default function Suppliers(){
  const [rows,setRows]=useState([]);
  const [f,setF]=useState({id:0,name:'',email:'',phone:'',address:''});

  const load=async()=>{ const {data}=await api.get('/suppliers/list.php'); setRows(data.data||[]); };
  useEffect(()=>{load();},[]);

  const save=async(e)=>{ e.preventDefault();
    if(f.id){ await api.post('/suppliers/update.php',f); } else { await api.post('/suppliers/create.php',f); }
    setF({id:0,name:'',email:'',phone:'',address:''}); load();
  };

  const del=async(id)=>{ if(!confirm('Delete?'))return; await api.post('/suppliers/delete.php',{id}); load(); };

  return (
    <div className="container my-4">
      <h4>Suppliers</h4>
      <form className="row g-2 mb-3" onSubmit={save}>
        <div className="col-md-3"><input className="form-control" placeholder="Name" value={f.name} onChange={e=>setF({...f,name:e.target.value})}/></div>
        <div className="col-md-2"><input className="form-control" placeholder="Email" value={f.email} onChange={e=>setF({...f,email:e.target.value})}/></div>
        <div className="col-md-2"><input className="form-control" placeholder="Phone" value={f.phone} onChange={e=>setF({...f,phone:e.target.value})}/></div>
        <div className="col-md-3"><input className="form-control" placeholder="Address" value={f.address} onChange={e=>setF({...f,address:e.target.value})}/></div>
        <div className="col-md-2"><button className="btn btn-primary">{f.id?'Update':'Add'}</button></div>
      </form>

      <table className="table table-striped">
        <thead><tr><th>#</th><th>Name</th><th>Email</th><th>Phone</th><th>Address</th><th>Action</th></tr></thead>
        <tbody>
          {rows.map(r=>(
            <tr key={r.id}>
              <td>{r.id}</td><td>{r.name}</td><td>{r.email}</td><td>{r.phone}</td><td>{r.address}</td>
              <td>
                <button className="btn btn-sm btn-outline-primary me-2" onClick={()=>setF(r)}>Edit</button>
                <button className="btn btn-sm btn-outline-danger" onClick={()=>del(r.id)}>Delete</button>
              </td>
            </tr>
          ))}
          {!rows.length && <tr><td colSpan="6">No suppliers</td></tr>}
        </tbody>
      </table>
    </div>
  );
}
