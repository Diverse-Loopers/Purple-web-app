import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import Orders from './pages/Orders';
import Products from './pages/Products';
import Categories from './pages/Categories';
import Agents from './pages/Agents';
import Payments from './pages/Payments';
import Coupons from './pages/Coupons';
import Banners from './pages/Banners';
import Analytics from './pages/Analytics';
import Login from './pages/Login';

const Guard = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return <div className="loading-screen"><div className="spinner" /></div>;
  return user ? children : <Navigate to="/login" />;
};

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/*" element={
          <Guard>
            <div className="admin-layout">
              <Sidebar />
              <main className="admin-main">
                <Routes>
                  <Route path="/" element={<Dashboard />} />
                  <Route path="/orders" element={<Orders />} />
                  <Route path="/products" element={<Products />} />
                  <Route path="/categories" element={<Categories />} />
                  <Route path="/agents" element={<Agents />} />
                  <Route path="/payments" element={<Payments />} />
                  <Route path="/coupons" element={<Coupons />} />
                  <Route path="/banners" element={<Banners />} />
                  <Route path="/analytics" element={<Analytics />} />
                </Routes>
              </main>
            </div>
          </Guard>
        } />
      </Routes>
    </BrowserRouter>
  );
}
