import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Package, Calendar, DollarSign, ChevronRight, ShoppingBag, Loader2, Banknote, CreditCard, QrCode } from 'lucide-react';
import api from '../lib/api';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Link } from 'react-router-dom';

interface OrderResponse {
  id: number;
  productId: number;
  productName: string;
  quantity: number;
  totalPrice: number;
  status: string;
  paymentType: string;
  orderDate: string;
}

const MyOrders: React.FC = () => {
  const [orders, setOrders] = useState<OrderResponse[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const response = await api.get('/orders/buyer');
        // Sort by date descending
        const sortedOrders = response.data.sort((a: OrderResponse, b: OrderResponse) => 
          new Date(b.orderDate).getTime() - new Date(a.orderDate).getTime()
        );
        setOrders(sortedOrders);
      } catch (err) {
        console.error('Failed to fetch orders', err);
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, []);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'COMPLETED': return 'bg-green-100 text-green-700 border-green-200';
      case 'PENDING': return 'bg-amber-100 text-amber-700 border-amber-200';
      case 'CANCELLED': return 'bg-red-100 text-red-700 border-red-200';
      default: return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  const getPaymentIcon = (type: string) => {
    switch (type) {
      case 'CASH_ON_DELIVERY': return <Banknote className="h-3 w-3 mr-1" />;
      case 'UPI': return <QrCode className="h-3 w-3 mr-1" />;
      case 'CARD': return <CreditCard className="h-3 w-3 mr-1" />;
      default: return <Banknote className="h-3 w-3 mr-1" />;
    }
  };

  const getPaymentLabel = (type: string) => {
    switch (type) {
      case 'CASH_ON_DELIVERY': return 'Cash';
      case 'UPI': return 'UPI';
      case 'CARD': return 'Card';
      default: return type || 'Cash';
    }
  };

  if (loading) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="container py-8 max-w-4xl mx-auto space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Your Orders</h1>
          <p className="text-muted-foreground mt-1">Track and manage your agricultural purchases</p>
        </div>
        <Link to="/marketplace">
          <Button variant="outline" size="sm">
            <ShoppingBag className="mr-2 h-4 w-4" />
            Shop More
          </Button>
        </Link>
      </div>

      {orders.length === 0 ? (
        <div className="text-center py-20 bg-muted/30 rounded-2xl border-2 border-dashed flex flex-col items-center">
          <Package className="h-16 w-16 text-muted-foreground/40 mb-4" />
          <h3 className="text-xl font-semibold">No orders yet</h3>
          <p className="text-muted-foreground mb-6 max-w-xs mx-auto">
            You haven't placed any orders. Start exploring the marketplace to support local farmers!
          </p>
          <Link to="/marketplace">
            <Button className="rounded-full px-8 shadow-lg shadow-primary/20">
              Go to Marketplace
            </Button>
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order, idx) => (
            <motion.div
              key={order.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05 }}
            >
              <Card className="hover:shadow-md transition-all border-none bg-secondary/20 overflow-hidden group">
                <div className={`h-1 w-full ${order.status === 'COMPLETED' ? 'bg-green-500' : 'bg-primary'}`} />
                <CardHeader className="p-6 pb-2">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-center space-x-3">
                      <div className="bg-background p-2 rounded-xl shadow-sm border">
                        <Package className="h-5 w-5 text-primary" />
                      </div>
                      <div>
                        <CardTitle className="text-lg">Order #{order.id}</CardTitle>
                        <CardDescription className="font-bold text-foreground">
                          {order.productName}
                        </CardDescription>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span className={`px-3 py-1 rounded-full text-[10px] font-black tracking-wider border uppercase ${getStatusColor(order.status)}`}>
                        {order.status}
                      </span>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="p-6 pt-2">
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-2">
                    <div className="space-y-1">
                      <p className="text-[10px] uppercase tracking-widest text-muted-foreground font-bold">Placed On</p>
                      <div className="flex items-center text-sm font-semibold">
                        <Calendar className="h-3 w-3 mr-1.5 text-muted-foreground" />
                        {new Date(order.orderDate).toLocaleDateString(undefined, { 
                          month: 'short', 
                          day: 'numeric', 
                          year: 'numeric' 
                        })}
                      </div>
                    </div>
                    <div className="space-y-1">
                      <p className="text-[10px] uppercase tracking-widest text-muted-foreground font-bold">Quantity</p>
                      <div className="flex items-center text-sm font-semibold">
                        <span className="bg-background px-2 py-0.5 rounded border text-xs">
                          {order.quantity} units
                        </span>
                      </div>
                    </div>
                    <div className="space-y-1">
                      <p className="text-[10px] uppercase tracking-widest text-muted-foreground font-bold">Total Price</p>
                      <div className="flex items-center text-sm font-bold text-primary">
                        <span className="text-xs mr-0.5">₹</span>
                        {order.totalPrice.toFixed(2)}
                      </div>
                    </div>
                    <div className="space-y-1">
                      <p className="text-[10px] uppercase tracking-widest text-muted-foreground font-bold">Method</p>
                      <div className="flex items-center text-xs font-bold text-muted-foreground bg-background/50 px-2 py-0.5 rounded-lg w-fit border border-secondary">
                        {getPaymentIcon(order.paymentType)}
                        {getPaymentLabel(order.paymentType)}
                      </div>
                    </div>
                    <div className="flex items-end justify-end">
                      <Button variant="ghost" size="sm" className="group-hover:translate-x-1 transition-transform">
                        Details <ChevronRight className="h-4 w-4 ml-1" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyOrders;
