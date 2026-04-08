import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '../components/ui/card';
import { Input } from '../components/ui/input';
import { Sprout, ShoppingCart, Search, Filter, Loader2, ShoppingBag } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useCart } from '../context/CartContext';

interface Product {
  id: number;
  name: string;
  description: string;
  category: string;
  price: number;
  stock: number;
  imageUrl: string;
  farmerUsername: string;
}

const Marketplace: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const { user } = useAuth();
  const { addToCart, totalItems } = useCart();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const response = await api.get('/products/public');
        setProducts(response.data);
      } catch (err) {
        console.error('Failed to fetch products', err);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, []);

  const filteredProducts = products.filter(p => 
    p.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    p.category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleAddToCart = (product: Product) => {
    if (!user) {
      window.location.href = '/login';
      return;
    }
    if (user.role !== 'BUYER') return;
    addToCart(product);
    navigate('/cart');
  };

  return (
    <div className="container py-8 space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Agricultural Marketplace</h1>
          <p className="text-muted-foreground mt-1">Direct from farm to your doorstep</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="relative w-full md:w-80">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input 
              placeholder="Search produce..." 
              className="pl-9"
              value={searchTerm}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearchTerm(e.target.value)}
            />
          </div>
          {user?.role === 'BUYER' && (
            <Button 
              className="relative" 
              variant="default"
              onClick={() => navigate('/cart')}
            >
              <ShoppingBag className="h-4 w-4 mr-2" />
              Cart
              {totalItems > 0 && (
                <span className="absolute -top-2 -right-2 bg-primary text-primary-foreground text-[10px] font-bold h-5 w-5 rounded-full flex items-center justify-center border-2 border-background">
                  {totalItems}
                </span>
              )}
            </Button>
          )}
        </div>
      </div>

      {loading ? (
        <div className="flex h-64 items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      ) : filteredProducts.length > 0 ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
          {filteredProducts.map((product, idx) => (
            <motion.div
              key={product.id}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.03 }}
            >
              <Card className="overflow-hidden h-full flex flex-col shadow-sm hover:shadow-xl hover:-translate-y-1.5 transition-all duration-300 border border-slate-100 bg-white group">
                <div className="aspect-[4/3] relative bg-muted overflow-hidden">
                  <img 
                    src={product.imageUrl || 'https://images.unsplash.com/photo-1500937386664-56d1dfef3854?w=300&fit=crop'} 
                    alt={product.name}
                    className="object-cover w-full h-full transition-transform duration-500 group-hover:scale-110"
                  />
                  <div className="absolute top-1.5 right-1.5 bg-white/95 backdrop-blur px-1.5 py-0.5 rounded text-[8px] font-bold text-primary uppercase shadow-xs">
                    {product.category}
                  </div>
                </div>
                <CardHeader className="p-2.5 pb-1">
                  <div className="flex justify-between items-start gap-1">
                    <CardTitle className="text-sm font-bold line-clamp-1 leading-tight">{product.name}</CardTitle>
                    <span className="text-xs font-black text-primary whitespace-nowrap">₹{product.price.toFixed(0)}</span>
                  </div>
                  <CardDescription className="line-clamp-2 text-[10px] leading-snug min-h-[28px] text-slate-500">
                    {product.description}
                  </CardDescription>
                </CardHeader>
                <CardContent className="p-2.5 py-0.5 flex-grow">
                  <div className="flex items-center text-[9px] text-slate-400 mt-0.5">
                    <span className="font-semibold mr-1">By:</span> {product.farmerUsername}
                  </div>
                </CardContent>
                <CardFooter className="p-2.5 pt-1.5">
                  {user?.role === 'BUYER' ? (
                    <Button 
                      size="sm"
                      className="w-full text-[10px] h-7 px-2" 
                      onClick={() => handleAddToCart(product)}
                      disabled={product.stock <= 0}
                    >
                      <ShoppingCart className="mr-1.5 h-3 w-3" />
                      {product.stock <= 0 ? 'Sold' : 'Buy'}
                    </Button>
                  ) : (
                    <div className="w-full py-1 bg-slate-50 rounded text-[8px] font-bold text-center text-slate-300 uppercase">
                       View
                    </div>
                  )}
                </CardFooter>
              </Card>
            </motion.div>
          ))}
        </div>
      ) : (
        <div className="text-center py-20 bg-muted/30 rounded-lg border-2 border-dashed">
          <Sprout className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-medium">No produce found</h3>
          <p className="text-muted-foreground">Try adjusting your search filters</p>
        </div>
      )}

    </div>
  );
};

export default Marketplace;
