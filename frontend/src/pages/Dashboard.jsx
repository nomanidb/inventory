// src/pages/Dashboard.jsx
import { useEffect, useState } from 'react';
import api from '../api';

export default function Dashboard(){
  const [stock,setStock]=useState([]);
  const [low,setLow]=useState([]); // ✅ low-stock items (name + stock)
  const [sales,setSales]=useState({total_orders:0,total_amount:0});
  const [purchases,setPurchases]=useState({total_orders:0,total_amount:0});
  const [loading,setLoading]=useState(true);

  useEffect(()=>{
    (async()=>{
      try{
        // Stock
        const s = await api.get('/reports/stock.php');
        setStock(s.data.data || []);

        // Low stock list (name, stock, reorder_level)
        const l = await api.get('/reports/low_stock.php');
        setLow(l.data.data || []);

        // This month date range
        const today = new Date().toISOString().slice(0,10);
        const start = today.slice(0,8) + '01';

        // Sales & Purchases summary
        const ss = await api.post('/reports/sales_summary.php',{start, end: today});
        setSales(ss.data);

        const pp = await api.post('/reports/purchase_summary.php',{start, end: today});
        setPurchases(pp.data);
      } finally {
        setLoading(false);
      }
    })();
  },[]);

  const totalProducts = stock.length;
  const totalLow = low.length;

  return (
    <div className="container my-4">
      {loading && <div className="mb-3">Loading dashboard...</div>}

      <div className="row g-3">
        {/* Total Products */}
        <div className="col-md-3">
          <div className="card p-3">
            <h6 className="mb-1">Total Products</h6>
            <h3 className="mb-0">{totalProducts}</h3>
          </div>
        </div>

        {/* Low Stock with badges */}
        <div className="col-md-3">
          <div className="card p-3">
            <h6 className="mb-1 d-flex align-items-center">
              Low Stock
              <span className="badge badge-danger ml-2">{totalLow}</span>
            </h6>
            {/* badges list */}
            <div className="mt-2" style={{maxHeight: 120, overflowY: 'auto'}}>
              {totalLow === 0 ? (
                <span className="text-muted small">No low stock items</span>
              ) : (
                low.map((p) => (
                  <span
                    key={p.id ?? p.sku ?? p.name}
                    className="badge badge-light text-dark mr-1 mb-1"
                    title={`Reorder ≤ ${p.reorder_level ?? 0}`}
                  >
                    {p.name} ({Number(p.stock)})
                  </span>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Sales (This Month) */}
        <div className="col-md-3">
          <div className="card p-3">
            <h6 className="mb-1">Sales (This Month)</h6>
            <h4 className="mb-0">{sales.total_orders} orders</h4>
            <div>৳ {Number(sales.total_amount).toFixed(2)}</div>
          </div>
        </div>

        {/* Purchases (This Month) */}
        <div className="col-md-3">
          <div className="card p-3">
            <h6 className="mb-1">Purchases (This Month)</h6>
            <h4 className="mb-0">{purchases.total_orders} orders</h4>
            <div>৳ {Number(purchases.total_amount).toFixed(2)}</div>
          </div>
        </div>
      </div>
    </div>
  );
}
