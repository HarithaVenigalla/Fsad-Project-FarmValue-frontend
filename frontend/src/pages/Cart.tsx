import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import api from '../lib/api';
import { ShoppingBag, Trash2, ArrowLeft, Loader2, Banknote, CreditCard, QrCode } from 'lucide-react';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '../components/ui/card';
import { motion, AnimatePresence } from 'framer-motion';

const CartPage: React.FC = () => {
  const { items, removeFromCart, updateQuantity, totalPrice, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [isPlacingOrder, setIsPlacingOrder] = useState(false);
  const [paymentType, setPaymentType] = useState<'CASH_ON_DELIVERY' | 'UPI' | 'CARD'>('CASH_ON_DELIVERY');

  const handlePlaceOrder = async () => {
    if (!user) return;
    setIsPlacingOrder(true);
    try {
      const orderRequests = items.map(item => ({
        productId: item.id,
        quantity: item.quantity,
        paymentType: paymentType
      }));
      
      await api.post('/orders/bulk', orderRequests);
      clearCart();
      navigate('/orders');
    } catch (err) {
      alert('Failed to place order. Please try again.');
    } finally {
      setIsPlacingOrder(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="container py-20 text-center space-y-6">
        <div className="bg-primary/5 w-24 h-24 rounded-full flex items-center justify-center mx-auto">
          <ShoppingBag className="h-12 w-12 text-primary/40" />
        </div>
        <h1 className="text-3xl font-bold tracking-tight">Your cart is empty</h1>
        <p className="text-muted-foreground max-w-md mx-auto">
          Looks like you haven't added anything to your cart yet. Explore our marketplace for fresh agricultural produce.
        </p>
        <Link to="/marketplace">
          <Button size="lg" className="mt-4">
            Browse Marketplace
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="container py-8 max-w-6xl">
      <div className="flex items-center space-x-4 mb-8">
        <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <h1 className="text-4xl font-black tracking-tighter">Review Your Order</h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Cart Items List */}
        <div className="lg:col-span-2 space-y-4">
          <AnimatePresence>
            {items.map((item) => (
              <motion.div
                key={item.id}
                layout
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="group relative bg-white rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-all overflow-hidden"
              >
                <div className="flex p-4 gap-4">
                  <div className="h-24 w-24 rounded-xl overflow-hidden bg-muted flex-shrink-0">
                    <img src={item.imageUrl} alt={item.name} className="h-full w-full object-cover" />
                  </div>
                  <div className="flex-grow space-y-1">
                    <div className="flex justify-between">
                      <h3 className="font-bold text-lg">{item.name}</h3>
                      <button 
                        onClick={() => removeFromCart(item.id)}
                        className="text-slate-400 hover:text-destructive transition-colors"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                    <p className="text-sm text-muted-foreground line-clamp-1">{item.category}</p>
                    <div className="flex items-center justify-between pt-2">
                       <span className="font-bold text-primary">₹{item.price.toFixed(2)}</span>
                       <div className="flex items-center space-x-3 bg-slate-50 rounded-lg p-1 border border-slate-100">
                          <button 
                            className="h-7 w-7 flex items-center justify-center rounded-md bg-white shadow-sm hover:bg-slate-100 font-bold"
                            onClick={() => updateQuantity(item.id, item.quantity - 1)}
                          >-</button>
                          <span className="text-sm font-bold w-4 text-center">{item.quantity}</span>
                          <button 
                            className="h-7 w-7 flex items-center justify-center rounded-md bg-white shadow-sm hover:bg-slate-100 font-bold"
                            onClick={() => updateQuantity(item.id, item.quantity + 1)}
                          >+</button>
                       </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        {/* Order Summary Sidebar */}
        <div className="space-y-6">
          <Card className="shadow-xl border-none ring-1 ring-slate-100">
            <CardHeader>
              <CardTitle className="text-xl">Payment Method</CardTitle>
              <CardDescription>Select how you'd like to pay</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <button
                onClick={() => setPaymentType('CASH_ON_DELIVERY')}
                className={`w-full flex items-center p-3 rounded-xl border-2 transition-all ${paymentType === 'CASH_ON_DELIVERY' ? 'border-primary bg-primary/5 text-primary shadow-sm' : 'border-slate-100 hover:border-slate-200'}`}
              >
                <Banknote className="h-5 w-5 mr-3" />
                <div className="text-left">
                  <div className="font-bold text-sm">Cash on Delivery</div>
                  <div className="text-[10px] opacity-70">Pay when receive</div>
                </div>
              </button>
              
              <button
                onClick={() => setPaymentType('UPI')}
                className={`w-full flex items-center p-3 rounded-xl border-2 transition-all ${paymentType === 'UPI' ? 'border-primary bg-primary/5 text-primary shadow-sm' : 'border-slate-100 hover:border-slate-200'}`}
              >
                <QrCode className="h-5 w-5 mr-3" />
                <div className="text-left">
                  <div className="font-bold text-sm">Digital UPI</div>
                  <div className="text-[10px] opacity-70">Coming soon</div>
                </div>
              </button>

              <button
                onClick={() => setPaymentType('CARD')}
                className={`w-full flex items-center p-3 rounded-xl border-2 transition-all ${paymentType === 'CARD' ? 'border-primary bg-primary/5 text-primary shadow-sm' : 'border-slate-100 hover:border-slate-200'}`}
              >
                <CreditCard className="h-5 w-5 mr-3" />
                <div className="text-left">
                  <div className="font-bold text-sm">Credit / Debit</div>
                  <div className="text-[10px] opacity-70">Coming soon</div>
                </div>
              </button>
            </CardContent>
            <div className="mx-6 h-px bg-slate-100" />
            <CardContent className="pt-6 space-y-4">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground uppercase font-semibold tracking-wider">Subtotal</span>
                <span className="font-bold">₹{totalPrice.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground uppercase font-semibold tracking-wider">Service Fee</span>
                <span className="font-bold text-emerald-600">FREE</span>
              </div>
              <div className="h-px bg-slate-100" />
              <div className="flex justify-between items-end">
                <span className="text-lg font-bold">Grand Total</span>
                <span className="text-2xl font-black text-primary">₹{totalPrice.toFixed(2)}</span>
              </div>
            </CardContent>
            <CardFooter>
              <Button 
                onClick={handlePlaceOrder}
                className="w-full h-14 text-lg font-bold shadow-lg shadow-primary/20" 
                disabled={isPlacingOrder}
              >
                {isPlacingOrder ? (
                  <>
                    <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                    Processing...
                  </>
                ) : (
                  'Place Order Now'
                )}
              </Button>
            </CardFooter>
          </Card>
          
          <div className="bg-emerald-50 border border-emerald-100 p-4 rounded-xl flex items-start gap-3">
             <div className="h-2 w-2 rounded-full bg-emerald-500 mt-1.5" />
             <p className="text-xs text-emerald-800 font-medium leading-relaxed">
                By placing this order, you agree to our terms of service. You will be able to track your fresh produce from the Dashboard.
             </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CartPage;
