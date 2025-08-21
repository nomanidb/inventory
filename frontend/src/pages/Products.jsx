import { useEffect, useState } from 'react';
import api from '../api';

export default function Products(){
  const [rows,setRows] = useState([]);
  const [form,setForm] = useState({id:0,name:'',sku:'',price:0,reorder_level:0});
  const [loading,setLoading] = useState(false);

  const load = async()=>{
    setLoading(true);
    const {data} = await api.get('/products/list.php');
    setRows(data.data||[]);
    setLoading(false);
  };

  useEffect(()=>{load();},[]);

  const save = async(e)=>{
    e.preventDefault();
    if(form.id){
      await api.post('/products/update.php', form);
    }else{
      await api.post('/products/create.php', form);
    }
    setForm({id:0,name:'',sku:'',price:0,reorder_level:0});
    load();
  };

  const edit = (r)=> setForm({...r});
  const del = async(id)=>{
    if(!confirm('Delete product?')) return;
    await api.post('/products/delete.php',{id});
    load();
  }

  return (
    <div className="container my-4">
      <h4>Products</h4>
      <form className="row g-2 mb-3" onSubmit={save}>
        <div className="col-md-3"><input className="form-control" placeholder="Name" value={form.name} onChange={e=>setForm({...form,name:e.target.value})}/></div>
        <div className="col-md-2"><input className="form-control" placeholder="SKU" value={form.sku} onChange={e=>setForm({...form,sku:e.target.value})}/></div>
        <div className="col-md-2"><input type="number" className="form-control" placeholder="Price" value={form.price} onChange={e=>setForm({...form,price:e.target.value})}/></div>
        <div className="col-md-2"><input type="number" className="form-control" placeholder="Reorder Level" value={form.reorder_level} onChange={e=>setForm({...form,reorder_level:e.target.value})}/></div>
        <div className="col-md-3">
          <button className="btn btn-primary me-2">{form.id? 'Update':'Add'}</button>
          {form.id ? <button type="button" className="btn btn-secondary" onClick={()=>setForm({id:0,name:'',sku:'',price:0,reorder_level:0})}>Cancel</button>:null}
        </div>
      </form>

      {loading? <div>Loading...</div> : (
        <div className="table-responsive">
          <table className="table table-striped">
            <thead><tr><th>ID</th><th>Name</th><th>SKU</th><th>Price</th><th>Reorder</th><th>Stock</th><th>Action</th></tr></thead>
            <tbody>
              {rows.map(r=>(
                <tr key={r.id}>
                  <td>{r.id}</td><td>{r.name}</td><td>{r.sku}</td><td>{r.price}</td><td>{r.reorder_level}</td><td>{r.stock}</td>
                  <td>
                    <button className="btn btn-sm btn-outline-primary me-2" onClick={()=>edit(r)}>Edit</button>
                    <button className="btn btn-sm btn-outline-danger" onClick={()=>del(r.id)}>Delete</button>
                  </td>
                </tr>
              ))}
              {!rows.length && <tr><td colSpan="7">No products</td></tr>}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
