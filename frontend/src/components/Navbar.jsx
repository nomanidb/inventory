import { Link, useNavigate, useLocation } from 'react-router-dom';
import api from '../api';

export default function Sidebar(){
  const navigate = useNavigate();
  const { pathname } = useLocation();

  const logout = async () => {
    try { await api.post('/auth/logout.php'); } catch {}
    localStorage.removeItem('token');
    navigate('/login');
  };

  // active link helper
  const isActive = (to) => pathname === to;

  return (
    <>
     
      <style>{`
        :root { --sidebar-w: 240px; }
        
        body { padding-left: var(--sidebar-w); }

        /* The fixed sidebar */
        .app-sidebar {
          position: fixed;
          top: 0; left: 0; bottom: 0;
          width: var(--sidebar-w);
          background: #212529; /* Bootstrap dark */
          color: #f8f9fa;
          z-index: 1040;
          overflow-y: auto;
          box-shadow: 0 0 0 1px rgba(255,255,255,0.05) inset;
        }
        .app-sidebar h4 {
          margin: 0; padding: 16px 20px;
          border-bottom: 1px solid rgba(255,255,255,0.1);
        }
        .app-sidebar .nav-link {
          color: #ced4da;
          padding: 10px 20px;
          display: block;
        }
        .app-sidebar .nav-link:hover { color: #fff; background: rgba(255,255,255,0.06); }
        .app-sidebar .nav-link.active { color: #fff; background: rgba(13,110,253,0.25); }

        .app-sidebar .logout-wrap { padding: 16px 20px; border-top: 1px solid rgba(255,255,255,0.1); }

        /* Responsive: on small screens keep content full-width; hide sidebar by default if needed */
        @media (max-width: 992px) {
          body { padding-left: 0; }
          .app-sidebar { transform: translateX(-100%); transition: transform .25s ease; }
          .app-sidebar.open { transform: translateX(0); }
        }
      `}</style>

      <div className="app-sidebar">
        <h4>Inventory</h4>
        <ul className="nav flex-column">
          <li className="nav-item">
            <Link className={`nav-link ${isActive('/') ? 'active' : ''}`} to="/">Dashboard</Link>
          </li>
          <li className="nav-item">
            <Link className={`nav-link ${isActive('/products') ? 'active' : ''}`} to="/products">Products</Link>
          </li>
          <li className="nav-item">
            <Link className={`nav-link ${isActive('/suppliers') ? 'active' : ''}`} to="/suppliers">Suppliers</Link>
          </li>
          <li className="nav-item">
            <Link className={`nav-link ${isActive('/customers') ? 'active' : ''}`} to="/customers">Customers</Link>
          </li>
          <li className="nav-item">
            <Link className={`nav-link ${isActive('/purchases') ? 'active' : ''}`} to="/purchases">Purchases</Link>
          </li>
          <li className="nav-item">
            <Link className={`nav-link ${isActive('/sales') ? 'active' : ''}`} to="/sales">Sales</Link>
          </li>
          <li className="nav-item">
            <Link className={`nav-link ${isActive('/reports') ? 'active' : ''}`} to="/reports">Reports</Link>
          </li>

          <Link to="/profile" className="btn btn-sm btn-dark  block py-2 px-4 hover:bg-gray-700">Change Your Profile Info</Link>
        </ul>

        <div className="logout-wrap">
          <button className="btn btn-outline-light w-100" onClick={logout}>Logout</button>
        </div>
      </div>
    </>
  );
}
