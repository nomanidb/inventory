import { useEffect, useState } from 'react';
import api, { API_BASE } from '../api';

export default function Sales(){
  const [customers,setCustomers]=useState([]);
  const [products,setProducts]=useState([]);
  const [date,setDate]=useState(()=>new Date().toISOString().slice(0,10));
  const [customer_id,setCustomerId]=useState('');
  
  const [items,setItems]=useState([{product_id:'',quantity:1,unit_price:0, vatEnabled:false, vat_percent:0}]);
  const [list,setList]=useState([]);
  const [err,setErr]=useState('');
  const [lastSaleId, setLastSaleId] = useState(null);
  const [lastVat, setLastVat] = useState(0);
  const [lastGrand, setLastGrand] = useState(0);

  const loadBasics=async()=>{
    const c = await api.get('/customers/list.php'); setCustomers(c.data.data||[]);
    const p = await api.get('/products/list.php');  setProducts(p.data.data||[]);
    const l = await api.get('/sales/list.php'); setList(l.data.data||[]);
  };
  useEffect(()=>{loadBasics();},[]);

  const addRow=()=> setItems([...items,{product_id:'',quantity:1,unit_price:0, vatEnabled:false, vat_percent:0}]);
  const removeRow=(i)=> setItems(items.filter((_,idx)=> idx!==i));
  const change=(i,f,v)=>{
    const cp=[...items];
    // টাইপ কাস্ট
    if (f === 'quantity' || f === 'unit_price' || f === 'vat_percent') {
      v = v === '' ? '' : Number(v);
    }
    if (f === 'vatEnabled') {
      v = Boolean(v);
      if (!v) { cp[i].vat_percent = 0; }
    }
    cp[i]={...cp[i],[f]:v};
    setItems(cp);
  };

  // live totals
  const calcTotals = ()=>{
    let subtotal=0, totalVat=0, grand=0;
    for(const it of items){
      const qty = Number(it.quantity||0);
      const price= Number(it.unit_price||0);
      const sub = qty * price;
      const vatp= it.vatEnabled ? Number(it.vat_percent||0) : 0;
      const vatAmt = sub * (vatp/100);
      const line = sub + vatAmt;
      subtotal += sub; totalVat += vatAmt; grand += line;
    }
    return {subtotal, totalVat, grand};
  };
  const {subtotal, totalVat, grand} = calcTotals();

  const submit=async(e)=>{
    e.preventDefault(); setErr(''); setLastSaleId(null);
    const clean = items
      .filter(it=>it.product_id && Number(it.quantity)>0)
      .map(it=>({
        product_id: it.product_id,
        quantity: Number(it.quantity),
        unit_price: Number(it.unit_price),
        vat_percent: it.vatEnabled ? Number(it.vat_percent||0) : 0
      }));
    if(!customer_id || !clean.length) { alert('Select customer & at least 1 item'); return; }
    try{
      const res = await api.post('/sales/create.php',{customer_id, sale_date:date, items:clean});
      // সফল সেলে lastSaleId + totals
      setLastSaleId(res?.data?.sale_id || null);
      setLastVat(res?.data?.total_vat ?? totalVat);
      setLastGrand(res?.data?.total ?? grand);

      // reset
      setCustomerId('');
      setItems([{product_id:'',quantity:1,unit_price:0, vatEnabled:false, vat_percent:0}]);

      const l = await api.get('/sales/list.php'); setList(l.data.data||[]);
    }catch(ex){
      setErr(ex?.response?.data?.details || 'Sale failed');
    }
  }

  const openInvoice = () => {
    if(!lastSaleId) return;
    const url = `${API_BASE}/sales/invoice.php?id=${lastSaleId}`;
    window.open(url, '_blank');
  };

  return (
    <div className="container my-4">
      <h4>Sales</h4>
      {err && <div className="alert alert-danger">{err}</div>}

      {/* Success + totals + invoice */}
      {lastSaleId && (
        <div className="alert alert-success d-flex flex-column flex-md-row justify-content-between align-items-start align-items-md-center">
          <div>
            <div>Sale created successfully. Sale ID: <strong>#{lastSaleId}</strong></div>
            <div className="small text-muted">
              Total VAT: <strong>৳ {Number(lastVat).toFixed(2)}</strong> &nbsp; | &nbsp;
              Grand Total: <strong>৳ {Number(lastGrand).toFixed(2)}</strong>
            </div>
          </div>
          <div className="mt-2 mt-md-0">
            <button className="btn btn-outline-primary" onClick={openInvoice}>Invoice</button>
          </div>
        </div>
      )}

      <form onSubmit={submit} className="mb-4">
        <div className="row g-2 mb-2">
          <div className="col-md-3">
            <label>Date</label>
            <input type="date" className="form-control" value={date} onChange={e=>setDate(e.target.value)}/>
          </div>
          <div className="col-md-4">
            <label>Customer</label>
            <select className="form-control" value={customer_id} onChange={e=>setCustomerId(e.target.value)}>
              <option value="">Select customer</option>
              {customers.map(s=><option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          </div>
        </div>

        <div className="table-responsive">
          <table className="table table-bordered align-middle">
            <thead>
              <tr>
                <th style={{width:260}}>Product</th>
                <th style={{width:90}}>Qty</th>
                <th style={{width:130}}>Unit Price</th>
                <th style={{width:90}}>VAT?</th>
                <th style={{width:130}}>VAT %</th>
                <th style={{width:140}}>Line (incl. VAT)</th>
                <th style={{width:80}}></th>
              </tr>
            </thead>
            <tbody>
              {items.map((it,i)=>{
                const qty = Number(it.quantity||0);
                const price = Number(it.unit_price||0);
                const sub = qty*price;
                const vatp = it.vatEnabled ? Number(it.vat_percent||0) : 0;
                const vatAmt = sub*(vatp/100);
                const line = sub+vatAmt;

                return (
                  <tr key={i}>
                    <td>
                      <select className="form-control" value={it.product_id} onChange={e=>change(i,'product_id',e.target.value)}>
                        <option value="">Select product</option>
                        {products.map(p=><option key={p.id} value={p.id}>{p.name} ({p.sku}) | Stock:{p.stock}</option>)}
                      </select>
                    </td>
                    <td>
                      <input type="number" className="form-control" value={it.quantity}
                        onChange={e=>change(i,'quantity',e.target.value)} />
                    </td>
                    <td>
                      <input type="number" className="form-control" value={it.unit_price}
                        onChange={e=>change(i,'unit_price',e.target.value)} />
                    </td>
                    <td className="text-center">
                      <input type="checkbox" className="form-check-input"
                        checked={!!it.vatEnabled}
                        onChange={e=>change(i,'vatEnabled',e.target.checked)} />
                    </td>
                    <td>
                      <input type="number" className="form-control"
                        placeholder="%" disabled={!it.vatEnabled}
                        value={it.vat_percent}
                        onChange={e=>change(i,'vat_percent',e.target.value)} />
                    </td>
                    <td className="text-right">{line.toFixed(2)}</td>
                    <td>
                      {items.length>1 && (
                        <button type="button" className="btn btn-sm btn-outline-danger" onClick={()=>removeRow(i)}>Remove</button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Totals (live) */}
        <div className="row g-2 justify-content-end">
          <div className="col-md-4">
            <div className="card p-3">
              <div className="d-flex justify-content-between">
                <span>Subtotal</span>
                <strong>৳ {subtotal.toFixed(2)}</strong>
              </div>
              <div className="d-flex justify-content-between">
                <span>Total VAT</span>
                <strong>৳ {totalVat.toFixed(2)}</strong>
              </div>
              <div className="d-flex justify-content-between border-top pt-2">
                <span>Grand Total</span>
                <strong>৳ {grand.toFixed(2)}</strong>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-3">
          <button type="button" className="btn btn-secondary me-2" onClick={addRow}>+ Add Row</button>
          <button className="btn btn-primary">Save Sale</button>
        </div>
      </form>

      <h5>Recent Sales</h5>
      <div className="table-responsive">
        <table className="table table-striped">
          <thead><tr><th>#</th><th>Date</th><th>Customer</th><th>Total (incl. VAT)</th><th>Invoice</th></tr></thead>
          <tbody>
            {list.map(r=>(
              <tr key={r.id}>
                <td>{r.id}</td>
                <td>{r.sale_date}</td>
                <td>{r.customer}</td>
                <td>{r.total_amount}</td>
                <td>
                  <a className="btn btn-sm btn-outline-primary"
                     href={`${API_BASE}/sales/invoice.php?id=${r.id}`}
                     target="_blank" rel="noreferrer">
                    Invoice
                  </a>
                </td>
              </tr>
            ))}
            {!list.length && <tr><td colSpan="5">No sales</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
