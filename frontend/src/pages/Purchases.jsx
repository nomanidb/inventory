import { useEffect, useState } from 'react';
import api from '../api';

export default function Purchases(){
  const [suppliers,setSuppliers]=useState([]);
  const [products,setProducts]=useState([]);
  const [date,setDate]=useState(()=>new Date().toISOString().slice(0,10));
  const [supplier_id,setSupplierId]=useState('');
  const [items,setItems]=useState([{product_id:'',quantity:1,unit_price:0}]);
  const [list,setList]=useState([]);

  const loadBasics=async()=>{
    const s = await api.get('/suppliers/list.php'); setSuppliers(s.data.data||[]);
    const p = await api.get('/products/list.php');  setProducts(p.data.data||[]);
    const l = await api.get('/purchases/list.php'); setList(l.data.data||[]);
  };
  useEffect(()=>{loadBasics();},[]);

  const addRow=()=> setItems([...items,{product_id:'',quantity:1,unit_price:0}]);
  const removeRow=(i)=> setItems(items.filter((_,idx)=> idx!==i));

  const change=(i,field,val)=>{
    const copy=[...items]; copy[i]={...copy[i],[field]:val}; setItems(copy);
  };

  const total = items.reduce((s,it)=> s + (Number(it.quantity||0)*Number(it.unit_price||0)), 0);

  const submit=async(e)=>{
    e.preventDefault();
    const clean = items.filter(it=>it.product_id && it.quantity>0);
    if(!supplier_id || !clean.length) { alert('Select supplier & at least 1 item'); return; }
    await api.post('/purchases/create.php',{supplier_id, purchase_date:date, items:clean});
    setSupplierId(''); setItems([{product_id:'',quantity:1,unit_price:0}]);
    const l = await api.get('/purchases/list.php'); setList(l.data.data||[]);
  }

  return (
    <div className="container my-4">
      <h4>Purchases</h4>
      <form onSubmit={submit} className="mb-4">
        <div className="row g-2 mb-2">
          <div className="col-md-3">
            <label>Date</label>
            <input type="date" className="form-control" value={date} onChange={e=>setDate(e.target.value)}/>
          </div>
          <div className="col-md-4">
            <label>Supplier</label>
            <select className="form-control" value={supplier_id} onChange={e=>setSupplierId(e.target.value)}>
              <option value="">Select supplier</option>
              {suppliers.map(s=><option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          </div>
        </div>

        <div className="table-responsive">
          <table className="table table-bordered align-middle">
            <thead><tr><th style={{width:300}}>Product</th><th>Qty</th><th>Unit Price</th><th>Line</th><th></th></tr></thead>
            <tbody>
              {items.map((it,i)=>(
                <tr key={i}>
                  <td>
                    <select className="form-control" value={it.product_id} onChange={e=>change(i,'product_id',e.target.value)}>
                      <option value="">Select product</option>
                      {products.map(p=><option key={p.id} value={p.id}>{p.name} ({p.sku})</option>)}
                    </select>
                  </td>
                  <td><input type="number" className="form-control" value={it.quantity} onChange={e=>change(i,'quantity',e.target.value)} /></td>
                  <td><input type="number" className="form-control" value={it.unit_price} onChange={e=>change(i,'unit_price',e.target.value)} /></td>
                  <td>{(Number(it.quantity||0)*Number(it.unit_price||0)).toFixed(2)}</td>
                  <td>{items.length>1 && <button type="button" className="btn btn-sm btn-outline-danger" onClick={()=>removeRow(i)}>Remove</button>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <button type="button" className="btn btn-secondary me-2" onClick={addRow}>+ Add Row</button>
        <button className="btn btn-primary">Save Purchase (Total ৳ {total.toFixed(2)})</button>
      </form>

      <h5>Recent Purchases</h5>
      <table className="table table-striped">
        <thead><tr><th>#</th><th>Date</th><th>Supplier</th><th>Total</th></tr></thead>
        <tbody>
          {list.map(r=>(
            <tr key={r.id}><td>{r.id}</td><td>{r.purchase_date}</td><td>{r.supplier}</td><td>{r.total_amount}</td></tr>
          ))}
          {!list.length && <tr><td colSpan="4">No purchases</td></tr>}
        </tbody>
      </table>
    </div>
  );
}
