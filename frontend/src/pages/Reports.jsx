import { useEffect, useState } from 'react';
import api from '../api';

export default function Reports(){
  const [stock,setStock]=useState([]);
  const [low,setLow]=useState([]);
  const [start,setStart]=useState(()=>new Date().toISOString().slice(0,8)+'01');
  const [end,setEnd]=useState(()=>new Date().toISOString().slice(0,10));
  const [saleSum,setSaleSum]=useState({total_orders:0,total_amount:0});
  const [purSum,setPurSum]=useState({total_orders:0,total_amount:0});

  const load=async()=>{
    const s = await api.get('/reports/stock.php'); setStock(s.data.data||[]);
    const l = await api.get('/reports/low_stock.php'); setLow(l.data.data||[]);
    const ss = await api.post('/reports/sales_summary.php',{start,end}); setSaleSum(ss.data);
    const pp = await api.post('/reports/purchase_summary.php',{start,end}); setPurSum(pp.data);
  };
  useEffect(()=>{load();},[]);

  const runRange=async()=>{
    const ss = await api.post('/reports/sales_summary.php',{start,end}); setSaleSum(ss.data);
    const pp = await api.post('/reports/purchase_summary.php',{start,end}); setPurSum(pp.data);
  };

  return (
    <div className="container my-4">
      <h4>Reports</h4>

      <div className="card p-3 mb-3">
        <div className="row g-2 align-items-end">
          <div className="col-md-3">
            <label>Start</label>
            <input type="date" className="form-control" value={start} onChange={e=>setStart(e.target.value)} />
          </div>
          <div className="col-md-3">
            <label>End</label>
            <input type="date" className="form-control" value={end} onChange={e=>setEnd(e.target.value)} />
          </div>
          <div className="col-md-3">
            <button className="btn btn-primary" onClick={runRange}>Refresh Summary</button>
          </div>
        </div>
      </div>

      <div className="row g-3 mb-4">
        <div className="col-md-6">
          <div className="card p-3">
            <h5>Sales Summary</h5>
            <div>Orders: {saleSum.total_orders}</div>
            <div>Total Amount: ৳ {Number(saleSum.total_amount).toFixed(2)}</div>
          </div>
        </div>
        <div className="col-md-6">
          <div className="card p-3">
            <h5>Purchase Summary</h5>
            <div>Orders: {purSum.total_orders}</div>
            <div>Total Amount: ৳ {Number(purSum.total_amount).toFixed(2)}</div>
          </div>
        </div>
      </div>

      <div className="row g-3">
        <div className="col-md-6">
          <h5>Current Stock</h5>
          <table className="table table-striped">
            <thead><tr><th>SKU</th><th>Name</th><th>Stock</th><th>Reorder</th></tr></thead>
            <tbody>
              {stock.map(p=>(
                <tr key={p.id}><td>{p.sku}</td><td>{p.name}</td><td>{p.stock}</td><td>{p.reorder_level}</td></tr>
              ))}
              {!stock.length && <tr><td colSpan="4">No data</td></tr>}
            </tbody>
          </table>
        </div>
        <div className="col-md-6">
          <h5>Low Stock</h5>
          <table className="table table-striped">
            <thead><tr><th>SKU</th><th>Name</th><th>Stock</th><th>Reorder</th></tr></thead>
            <tbody>
              {low.map(p=>(
                <tr key={p.id}><td>{p.sku}</td><td>{p.name}</td><td>{p.stock}</td><td>{p.reorder_level}</td></tr>
              ))}
              {!low.length && <tr><td colSpan="4">No low stock</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
