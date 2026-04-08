import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ShoppingCart, Plus, Minus, Trash2, PackageCheck, AlertCircle, Banknote, CreditCard, QrCode } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { Button } from './ui/button';
import api from '../lib/api';
import { useAuth } from '../context/AuthContext';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

const CartDrawer: React.FC<CartDrawerProps> = ({ isOpen, onClose }) => {
  const { items, updateQuantity, removeFromCart, clearCart, totalPrice, totalItems } = useCart();
  const { user } = useAuth();
  const [isOrdering, setIsOrdering] = useState(false);
  const [orderStatus, setOrderStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [paymentType, setPaymentType] = useState('CASH_ON_DELIVERY');

  const paymentMethods = [
    { id: 'CASH_ON_DELIVERY', label: 'Cash on Delivery', icon: Banknote, description: 'Pay when you receive' },
    { id: 'UPI', label: 'UPI / Scan', icon: QrCode, description: 'Instant transfer', soon: true },
    { id: 'CARD', label: 'Card Payment', icon: CreditCard, description: 'Credit or Debit', soon: true }
  ];

  const handlePlaceOrder = async () => {
    if (!user) {
      window.location.href = '/login';
      return;
    }

    setIsOrdering(true);
    setOrderStatus('idle');

    try {
      const orderRequests = items.map(item => ({
        productId: item.id,
        quantity: item.quantity,
        paymentType: paymentType
      }));

      // Use the new bulk endpoint
      await api.post('/orders/bulk', orderRequests);
      
      setOrderStatus('success');
      setTimeout(() => {
        clearCart();
        onClose();
        setOrderStatus('idle');
      }, 2000);
    } catch (err) {
      console.error('Order failed', err);
      setOrderStatus('error');
    } finally {
      setIsOrdering(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[100]"
          />

          {/* Drawer */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed right-0 top-0 h-full w-full max-w-md bg-background border-l shadow-2xl z-[101] flex flex-col"
          >
            <div className="p-6 border-b flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <ShoppingCart className="h-5 w-5 text-primary" />
                <h2 className="text-xl font-bold">Your Produce Cart</h2>
                <span className="bg-primary/10 text-primary text-xs font-bold px-2 py-1 rounded-full">
                  {totalItems} items
                </span>
              </div>
              <Button variant="ghost" size="icon" onClick={onClose}>
                <X className="h-5 w-5" />
              </Button>
            </div>

            <div className="flex-grow overflow-y-auto p-6 space-y-6">
              {items.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center space-y-4 opacity-60">
                  <div className="bg-muted p-4 rounded-full">
                    <ShoppingCart className="h-12 w-12" />
                  </div>
                  <div>
                    <h3 className="text-lg font-medium">Cart is empty</h3>
                    <p className="text-sm">Explore the marketplace to add fresh goods</p>
                  </div>
                  <Button onClick={onClose} variant="outline">Browse Marketplace</Button>
                </div>
              ) : (
                items.map((item) => (
                  <div key={item.id} className="flex space-x-4 animate-in slide-in-from-right duration-300">
                    <div className="h-20 w-20 rounded-lg overflow-hidden flex-shrink-0 bg-muted">
                      <img 
                        src={item.imageUrl || 'https://images.unsplash.com/photo-1500937386664-56d1dfef3854?w=100&h=100&fit=crop'} 
                        alt={item.name}
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div className="flex-grow">
                      <div className="flex justify-between items-start">
                        <h4 className="font-bold text-sm leading-tight">{item.name}</h4>
                        <span className="font-bold text-primary text-sm">₹{(item.price * item.quantity).toFixed(2)}</span>
                      </div>
                      <div className="flex items-center justify-between mt-4">
                        <div className="flex items-center space-x-2 bg-secondary/50 rounded-lg p-1">
                          <button 
                            onClick={() => updateQuantity(item.id, item.quantity - 1)}
                            className="p-1 hover:bg-background rounded transition-colors"
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="text-xs font-bold w-4 text-center">{item.quantity}</span>
                          <button 
                            onClick={() => updateQuantity(item.id, item.quantity + 1)}
                            disabled={item.quantity >= item.stock}
                            className="p-1 hover:bg-background rounded transition-colors disabled:opacity-30"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>
                        <button 
                          onClick={() => removeFromCart(item.id)}
                          className="text-destructive hover:bg-destructive/10 p-2 rounded-lg transition-colors"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {items.length > 0 && (
              <div className="p-6 border-t bg-secondary/20 space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground">Subtotal</span>
                  <span className="text-2xl font-black">₹{totalPrice.toFixed(2)}</span>
                </div>

                <div className="space-y-3 py-2">
                  <p className="text-[10px] uppercase font-black tracking-widest text-muted-foreground mr-auto">Select Payment Method</p>
                  <div className="grid grid-cols-1 gap-2">
                    {paymentMethods.map((method) => {
                      const Icon = method.icon;
                      const isSelected = paymentType === method.id;
                      return (
                        <button
                          key={method.id}
                          onClick={() => !method.soon && setPaymentType(method.id)}
                          className={`
                            relative flex items-center p-3 rounded-xl border-2 transition-all text-left
                            ${isSelected 
                              ? 'border-primary bg-primary/5 ring-1 ring-primary' 
                              : 'border-secondary bg-background hover:border-muted-foreground/30'}
                            ${method.soon ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer'}
                          `}
                        >
                          <div className={`p-2 rounded-lg mr-3 ${isSelected ? 'bg-primary text-primary-foreground' : 'bg-secondary'}`}>
                            <Icon className="h-4 w-4" />
                          </div>
                          <div className="flex-grow">
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-bold leading-none">{method.label}</span>
                              {method.soon && (
                                <span className="text-[8px] bg-secondary px-1.5 py-0.5 rounded-full font-black uppercase tracking-tighter">Soon</span>
                              )}
                            </div>
                            <p className="text-[10px] text-muted-foreground mt-1">{method.description}</p>
                          </div>
                          {isSelected && (
                            <motion.div 
                              layoutId="payment-indicator"
                              className="absolute right-3 h-2 w-2 rounded-full bg-primary"
                            />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
                
                {orderStatus === 'success' ? (
                  <div className="bg-primary/20 text-primary p-4 rounded-xl flex items-center justify-center space-x-2 animate-in zoom-in duration-300">
                    <PackageCheck className="h-5 w-5" />
                    <span className="font-bold">Order Confirmed!</span>
                  </div>
                ) : orderStatus === 'error' ? (
                  <div className="bg-destructive/20 text-destructive p-4 rounded-xl flex items-center justify-center space-x-2 animate-in shake-1 border border-destructive/30">
                    <AlertCircle className="h-5 w-5" />
                    <span className="font-bold">Failed to place order. Try again.</span>
                  </div>
                ) : (
                  <Button 
                    className="w-full h-12 text-lg font-bold shadow-lg shadow-primary/20"
                    onClick={handlePlaceOrder}
                    disabled={isOrdering}
                  >
                    {isOrdering ? 'Processing...' : 'Place Order Now'}
                  </Button>
                )}
                <p className="text-[10px] text-center text-muted-foreground">
                  By placing an order, you agree to our terms of service and direct farmer pricing.
                </p>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default CartDrawer;
