import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import ProtectedLayout from './components/Layout';
import LoginPage from './pages/LoginPage';
import BrowsePage from './pages/BrowsePage';
import OrdersPage from './pages/OrdersPage';
import BillPage from './pages/BillPage';

export default function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route element={<ProtectedLayout />}>
              <Route path="/browse" element={<BrowsePage />} />
              <Route path="/orders" element={<OrdersPage />} />
              <Route path="/bill" element={<BillPage />} />
            </Route>
            <Route path="*" element={<Navigate to="/browse" replace />} />
          </Routes>
        </BrowserRouter>
      </CartProvider>
    </AuthProvider>
  );
}
