import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import Navbar from './components/Navbar';
import Landing from './pages/Landing';
import Login from './pages/Login';
import Register from './pages/Register';
import AdminDash from './pages/AdminDash';
import FarmerStudio from './pages/FarmerStudio';
import Marketplace from './pages/Marketplace';
import MyOrders from './pages/MyOrders';
import CartPage from './pages/Cart';
import AdminFarmers from './pages/AdminFarmers';
import AdminBuyers from './pages/AdminBuyers';

const ProtectedRoute: React.FC<{ children: React.ReactNode; allowedRoles?: string[] }> = ({ children, allowedRoles }) => {
  const { user, isLoading } = useAuth();

  if (isLoading) return <div className="h-screen w-full flex items-center justify-center">Loading...</div>;
  if (!user) return <Navigate to="/login" replace />;
  if (allowedRoles && !allowedRoles.includes(user.role)) return <Navigate to="/" replace />;

  return <>{children}</>;
};

const App: React.FC = () => {
  return (
    <AuthProvider>
      <CartProvider>
        <div className="min-h-screen bg-background font-sans">
          <Navbar />
          <main>
            <Routes>
              <Route path="/" element={<Landing />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/marketplace" element={<Marketplace />} />
              <Route path="/orders" element={<ProtectedRoute allowedRoles={['BUYER']}><MyOrders /></ProtectedRoute>} />
              <Route path="/cart" element={<ProtectedRoute allowedRoles={['BUYER']}><CartPage /></ProtectedRoute>} />
              
              <Route 
                path="/admin/*" 
                element={
                  <ProtectedRoute allowedRoles={['ADMIN']}>
                    <Routes>
                      <Route index element={<AdminDash />} />
                      <Route path="farmers" element={<AdminFarmers />} />
                      <Route path="buyers" element={<AdminBuyers />} />
                    </Routes>
                  </ProtectedRoute>
                } 
              />
              
              <Route 
                path="/farmer/*" 
                element={
                  <ProtectedRoute allowedRoles={['FARMER']}>
                    <FarmerStudio />
                  </ProtectedRoute>
                } 
              />
            </Routes>
          </main>
        </div>
      </CartProvider>
    </AuthProvider>
  );
};

export default App;
