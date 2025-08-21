import { Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Products from './pages/Products.jsx';
import Suppliers from './pages/Suppliers.jsx';
import Customers from './pages/Customers.jsx';
import Purchases from './pages/Purchases.jsx';
import Sales from './pages/Sales.jsx';
import Reports from './pages/Reports.jsx';
import Navbar from './components/Navbar.jsx';
import AdminProfile from './pages/AdminProfile.jsx';

function PrivateRoute({ children }) {
  const token = localStorage.getItem('token');
  return token ? children : <Navigate to="/login" replace />;
}

export default function App(){
  return (
    <>
      <Routes>
        <Route path="/login" element={<Login/>} />
        <Route path="/*" element={
          <PrivateRoute>
            <Navbar/>
            <Routes>
              <Route path="/" element={<Dashboard/>}/>
              <Route path="/products" element={<Products/>}/>
              <Route path="/suppliers" element={<Suppliers/>}/>
              <Route path="/customers" element={<Customers/>}/>
              <Route path="/purchases" element={<Purchases/>}/>
              <Route path="/sales" element={<Sales/>}/>
              <Route path="/reports" element={<Reports/>}/>
              <Route path="/profile" element={<AdminProfile/>}/>
            </Routes>
          </PrivateRoute>
        }/>
      </Routes>
    </>
  );
}
