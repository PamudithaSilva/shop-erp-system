import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Layout        from './components/layout/Layout';
import Login         from './pages/Login';
import Dashboard     from './pages/Dashboard';
import Customers     from './pages/Customers';
import Categories    from './pages/Categories';
import Suppliers     from './pages/Suppliers';
import Products      from './pages/Products';
import Sales         from './pages/Sales';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword  from './pages/ResetPassword';
import PurchaseOrders from './pages/PurchaseOrders';
import InventoryAlerts from './pages/InventoryAlerts';

function Guard({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  if (loading) return (
    <div className="flex h-screen items-center justify-center">
      <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin"/>
    </div>
  );
  return user ? <>{children}</> : <Navigate to="/login" replace />;
}

export default function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="/login"           element={<Login />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password"  element={<ResetPassword />} />
        <Route path="/" element={<Guard><Layout /></Guard>}>
          <Route index        element={<Navigate to="/dashboard" replace />} />
          <Route path="dashboard"  element={<Dashboard />} />
          <Route path="customers"  element={<Customers />} />
          <Route path="categories" element={<Categories />} />
          <Route path="suppliers"  element={<Suppliers />} />
          <Route path="products"   element={<Products />} />
          <Route path="sales"      element={<Sales />} />
          <Route path="purchase-orders" element={<PurchaseOrders />} />
          <Route path="inventory-alerts" element={<InventoryAlerts />} />
        </Route>
      </Routes>
    </AuthProvider>
  );
}
