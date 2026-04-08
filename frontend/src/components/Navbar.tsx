import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Sprout, LayoutDashboard, ShoppingCart, LogOut, User, ShoppingBag, Users } from 'lucide-react';
import { useCart } from '../context/CartContext';
import CartDrawer from './CartDrawer';
import { Button } from './ui/button'; // I'll create this later

const Navbar: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { totalItems } = useCart();
  const [isCartOpen, setIsCartOpen] = React.useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center justify-between">
        <Link to="/" className="flex items-center space-x-2">
          <Sprout className="h-6 w-6 text-primary" />
          <span className="text-xl font-bold tracking-tight">AgriValue</span>
        </Link>

        <div className="flex items-center space-x-6">
          <Link to="/marketplace" className="text-sm font-medium transition-colors hover:text-primary">
            Marketplace
          </Link>
          
          {user ? (
            <>
              {user.role === 'ADMIN' && (
                <>
                  <Link to="/admin" className="flex items-center space-x-1 text-sm font-medium hover:text-primary">
                    <LayoutDashboard className="h-4 w-4" />
                    <span>Dashboard</span>
                  </Link>
                  <Link to="/admin/farmers" className="flex items-center space-x-1 text-sm font-medium hover:text-primary">
                    <Users className="h-4 w-4" />
                    <span>Farmers</span>
                  </Link>
                  <Link to="/admin/buyers" className="flex items-center space-x-1 text-sm font-medium hover:text-primary">
                    <ShoppingBag className="h-4 w-4" />
                    <span>Buyers</span>
                  </Link>
                </>
              )}
              {user.role === 'FARMER' && (
                <Link to="/farmer" className="flex items-center space-x-1 text-sm font-medium hover:text-primary">
                  <LayoutDashboard className="h-4 w-4" />
                  <span>Farmer Studio</span>
                </Link>
              )}
              {user.role === 'BUYER' && (
                <>
                  <Link to="/cart" className="flex items-center space-x-1 text-sm font-medium hover:text-primary relative pr-2">
                    <ShoppingCart className="h-4 w-4" />
                    <span>My Cart</span>
                    {totalItems > 0 && (
                      <span className="absolute -top-1.5 -right-0.5 bg-primary text-primary-foreground text-[9px] font-bold h-3.5 w-3.5 rounded-full flex items-center justify-center">
                        {totalItems}
                      </span>
                    )}
                  </Link>
                  <Link to="/orders" className="flex items-center space-x-1 text-sm font-medium hover:text-primary">
                    <ShoppingBag className="h-4 w-4" />
                    <span>My Orders</span>
                  </Link>
                </>
              )}
              
              <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-2 px-3 py-1 bg-secondary rounded-full">
                  <User className="h-4 w-4 text-muted-foreground" />
                  <span className="text-xs font-semibold">{user.username}</span>
                </div>
                <Button variant="ghost" size="sm" onClick={handleLogout}>
                  <LogOut className="h-4 w-4 mr-2" />
                  Logout
                </Button>
              </div>
            </>
          ) : (
            <div className="flex items-center space-x-3">
              <Link to="/login">
                <Button variant="ghost" size="sm">Login</Button>
              </Link>
              <Link to="/register">
                <Button size="sm">Get Started</Button>
              </Link>
            </div>
          )}
        </div>
      </div>
      <CartDrawer isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} />
    </nav>
  );
};

export default Navbar;
