import React, { useState, useEffect } from 'react';
import api from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Plus, Package, Trash2, Edit, Loader2, ArrowLeft, ShoppingBag, Banknote, CreditCard, QrCode, Calendar, User } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface Product {
  id: number;
  name: string;
  description: string;
  category: string;
  price: number;
  stock: number;
  imageUrl: string;
}

interface OrderResponse {
  id: number;
  productId: number;
  productName: string;
  quantity: number;
  totalPrice: number;
  status: string;
  paymentType: string;
  buyerUsername: string;
  orderDate: string;
}

const FarmerStudio: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [receivedOrders, setReceivedOrders] = useState<OrderResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);
  const [activeTab, setActiveTab] = useState<'inventory' | 'orders'>('inventory');
  
  const [newProduct, setNewProduct] = useState({
    name: '',
    description: '',
    category: 'Vegetables',
    price: 0,
    stock: 0,
    imageUrl: ''
  });
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  const { user } = useAuth();

  useEffect(() => {
    fetchMyProducts();
    fetchReceivedOrders();
  }, []);

  const fetchMyProducts = async () => {
    try {
      const response = await api.get('/products/farmer');
      setProducts(response.data);
    } catch (err) {
      console.error('Failed to fetch products', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchReceivedOrders = async () => {
    try {
      const response = await api.get('/orders/farmer');
      setReceivedOrders(response.data);
    } catch (err) {
      console.error('Failed to fetch orders', err);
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

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setSelectedFile(file);
      
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleEdit = (product: Product) => {
    setEditingProduct(product);
    setNewProduct({
      name: product.name,
      description: product.description,
      category: product.category,
      price: product.price,
      stock: product.stock,
      imageUrl: product.imageUrl
    });
    setImagePreview(product.imageUrl);
    setShowAddForm(true);
  };

  const handleAddProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      let finalImageUrl = newProduct.imageUrl;

      // Upload file if selected (and changed)
      if (selectedFile) {
        const formData = new FormData();
        formData.append('file', selectedFile);
        
        const uploadResponse = await api.post('/upload/image', formData, {
          headers: {
            'Content-Type': 'multipart/form-data'
          }
        });
        finalImageUrl = uploadResponse.data.url;
      }

      if (!finalImageUrl) {
        alert('Please provide an image or upload one.');
        setLoading(false);
        return;
      }

      if (editingProduct) {
        // Update existing product
        await api.put(`/products/${editingProduct.id}`, { ...newProduct, imageUrl: finalImageUrl });
      } else {
        // Create new product
        await api.post('/products', { ...newProduct, imageUrl: finalImageUrl });
      }

      setShowAddForm(false);
      setEditingProduct(null);
      setNewProduct({
        name: '',
        description: '',
        category: 'Vegetables',
        price: 0,
        stock: 0,
        imageUrl: ''
      });
      setSelectedFile(null);
      setImagePreview(null);
      fetchMyProducts();
    } catch (err: any) {
      console.error('Failed to save product', err);
      const errorMessage = err.response?.data?.message || err.response?.data?.error || err.message || 'Failed to save product';
      alert(`Error: ${errorMessage}`);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this product?')) return;
    try {
      await api.delete(`/products/${id}`);
      fetchMyProducts();
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || err.message || 'Failed to delete product';
      alert(`Error: ${errorMessage}`);
    }
  };

  return (
    <div className="container py-8 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Farmer Studio</h1>
          <p className="text-muted-foreground mt-1">Manage your harvest and inventory</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="bg-muted p-1 rounded-lg flex">
            <button 
              onClick={() => setActiveTab('inventory')}
              className={`px-4 py-1.5 rounded-md text-sm font-bold transition-all ${activeTab === 'inventory' ? 'bg-background shadow-sm' : 'text-muted-foreground hover:text-foreground'}`}
            >
              Inventory
            </button>
            <button 
              onClick={() => setActiveTab('orders')}
              className={`px-4 py-1.5 rounded-md text-sm font-bold transition-all ${activeTab === 'orders' ? 'bg-background shadow-sm' : 'text-muted-foreground hover:text-foreground'}`}
            >
              Orders
            </button>
          </div>
          <Button onClick={() => {
            if (showAddForm) {
              setShowAddForm(false);
              setEditingProduct(null);
              setNewProduct({ name: '', description: '', category: 'Vegetables', price: 0, stock: 0, imageUrl: '' });
              setImagePreview(null);
            } else {
              setShowAddForm(true);
            }
          }}>
            {showAddForm ? <ArrowLeft className="mr-2 h-4 w-4" /> : <Plus className="mr-2 h-4 w-4" />}
            {showAddForm ? 'Back to Inventory' : 'Add New Produce'}
          </Button>
        </div>
      </div>

      <AnimatePresence mode="wait">
        {showAddForm ? (
          <motion.div
            key="add-form"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
          >
            <Card className="max-w-2xl mx-auto shadow-lg border-2 border-primary/20">
              <CardHeader>
                <CardTitle>{editingProduct ? 'Edit Product Details' : 'Product Details'}</CardTitle>
                <CardDescription>
                  {editingProduct ? 'Update the information for your product' : 'Enter the information for your new agricultural product'}
                </CardDescription>
              </CardHeader>
              <form onSubmit={handleAddProduct}>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="name">Product Name</Label>
                      <Input 
                        id="name" 
                        value={newProduct.name} 
                        onChange={(e: React.ChangeEvent<HTMLInputElement>) => setNewProduct({...newProduct, name: e.target.value})}
                        placeholder="Organic Carrots" 
                        required 
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="category">Category</Label>
                      <select 
                        id="category" 
                        className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                        value={newProduct.category}
                        onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setNewProduct({...newProduct, category: e.target.value})}
                      >
                        <option>Vegetables</option>
                        <option>Fruits</option>
                        <option>Grains</option>
                        <option>Livestock</option>
                        <option>Dairy</option>
                      </select>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="description">Description</Label>
                    <textarea 
                      id="description" 
                      className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                      value={newProduct.description}
                      onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setNewProduct({...newProduct, description: e.target.value})}
                      placeholder="High-quality organic carrots grown with love..."
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="price">Price (₹)</Label>
                      <Input 
                        id="price" 
                        type="number" 
                        step="0.01"
                        value={newProduct.price}
                        onChange={(e: React.ChangeEvent<HTMLInputElement>) => setNewProduct({...newProduct, price: parseFloat(e.target.value)})}
                        required 
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="stock">Available Stock</Label>
                      <Input 
                        id="stock" 
                        type="number"
                        value={newProduct.stock}
                        onChange={(e: React.ChangeEvent<HTMLInputElement>) => setNewProduct({...newProduct, stock: parseInt(e.target.value)})}
                        required 
                      />
                    </div>
                  </div>
                  <div className="space-y-4">
                    <Label>Product Image</Label>
                    <div 
                      className="border-2 border-dashed border-primary/20 rounded-xl p-8 flex flex-col items-center justify-center bg-primary/5 hover:bg-primary/10 transition-colors cursor-pointer relative overflow-hidden group"
                      onClick={() => document.getElementById('fileInput')?.click()}
                    >
                      {imagePreview ? (
                        <div className="absolute inset-0">
                          <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
                          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                            <Plus className="h-8 w-8 text-white" />
                          </div>
                        </div>
                      ) : (
                        <>
                          <div className="p-4 bg-white rounded-full shadow-sm mb-3">
                            <Plus className="h-6 w-6 text-primary" />
                          </div>
                          <p className="text-sm font-bold text-primary">Browse from Device</p>
                          <p className="text-[10px] text-muted-foreground mt-1 uppercase tracking-widest">JPG, PNG up to 5MB</p>
                        </>
                      )}
                      <input 
                        id="fileInput" 
                        type="file" 
                        className="hidden" 
                        onChange={handleFileChange}
                        accept="image/*" 
                      />
                    </div>
                    
                    <div className="relative">
                      <div className="absolute inset-0 flex items-center">
                        <span className="w-full border-t border-muted-foreground/20" />
                      </div>
                      <div className="relative flex justify-center text-[10px] uppercase font-black text-muted-foreground/40 bg-white px-2">
                        <span>OR USE URL</span>
                      </div>
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="imageUrl" className="text-[10px] uppercase tracking-widest font-black opacity-50">Direct Image Link</Label>
                      <Input 
                        id="imageUrl" 
                        value={newProduct.imageUrl}
                        onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                          setNewProduct({...newProduct, imageUrl: e.target.value});
                          setImagePreview(e.target.value);
                          setSelectedFile(null);
                        }}
                        placeholder="https://..." 
                        className="bg-muted/30 border-none h-11"
                      />
                    </div>
                  </div>
                </CardContent>
                <CardHeader>
                  <Button type="submit" className="w-full" disabled={loading}>
                    {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    {editingProduct ? 'Update Product' : 'Publish Product'}
                  </Button>
                </CardHeader>
              </form>
            </Card>
          </motion.div>
        ) : activeTab === 'inventory' ? (
          <motion.div
            key="inventory"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            {/* ... inventory table content ... */}
            <Card className="border-none shadow-md overflow-hidden">
{/* Inventory table content from line 198 to 258 */}
              <div className="w-full overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-muted text-muted-foreground">
                    <tr>
                      <th className="px-6 py-4 text-left font-medium">Product</th>
                      <th className="px-6 py-4 text-left font-medium">Category</th>
                      <th className="px-6 py-4 text-left font-medium">Price</th>
                      <th className="px-6 py-4 text-left font-medium">Stock</th>
                      <th className="px-6 py-4 text-right font-medium">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {products.length > 0 ? products.map((product) => (
                      <tr key={product.id} className="hover:bg-muted/50 transition-colors">
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="h-10 w-10 rounded bg-muted flex items-center justify-center overflow-hidden">
                              <img src={product.imageUrl} alt="" className="h-full w-full object-cover" />
                            </div>
                            <span className="font-semibold">{product.name}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <span className="inline-flex items-center px-2 py-1 rounded-full bg-secondary text-[10px] font-bold uppercase">
                            {product.category}
                          </span>
                        </td>
                        <td className="px-6 py-4 font-medium text-primary">₹{product.price.toFixed(2)}</td>
                        <td className="px-6 py-4">
                          <div className="flex flex-col">
                            <span>{product.stock} units</span>
                            <div className="w-16 h-1 mt-1 bg-muted rounded-full overflow-hidden">
                                <div 
                                    className={`h-full ${product.stock < 10 ? 'bg-destructive' : 'bg-primary'}`} 
                                    style={{ width: `${Math.min(100, (product.stock / 50) * 100)}%` }}
                                ></div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <div className="flex justify-end gap-2">
                            <Button 
                              variant="ghost" 
                              size="icon" 
                              className="h-8 w-8"
                              onClick={() => handleEdit(product)}
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => handleDelete(product.id)}>
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    )) : (
                      <tr>
                        <td colSpan={5} className="px-6 py-12 text-center text-muted-foreground">
                          <Package className="h-10 w-10 mx-auto mb-2 opacity-20" />
                          <p>No products in your inventory yet.</p>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </Card>
          </motion.div>
        ) : (
          <motion.div
            key="orders"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <Card className="border-none shadow-md overflow-hidden">
              <div className="w-full overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-muted text-muted-foreground">
                    <tr>
                      <th className="px-6 py-4 text-left font-medium">Order ID / Date</th>
                      <th className="px-6 py-4 text-left font-medium">Product</th>
                      <th className="px-6 py-4 text-left font-medium">Buyer</th>
                      <th className="px-6 py-4 text-left font-medium">Total Price</th>
                      <th className="px-6 py-4 text-left font-medium">Payment Method</th>
                      <th className="px-6 py-4 text-right font-medium">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {receivedOrders.length > 0 ? receivedOrders.map((order) => (
                      <tr key={order.id} className="hover:bg-muted/50 transition-colors">
                        <td className="px-6 py-4">
                          <div className="flex flex-col">
                            <span className="font-bold">ORD-{order.id}</span>
                            <div className="flex items-center text-[10px] text-muted-foreground mt-1">
                                <Calendar className="h-2 w-2 mr-1" />
                                {new Date(order.orderDate).toLocaleDateString()}
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <span className="font-medium">{order.productName}</span>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center text-xs font-semibold text-slate-700 bg-slate-100 px-2 py-1 rounded-full w-fit">
                            <User className="h-3 w-3 mr-1 text-slate-500" />
                            {order.buyerUsername}
                          </div>
                        </td>
                        <td className="px-6 py-4 font-black text-primary">₹{order.totalPrice.toFixed(2)}</td>
                        <td className="px-6 py-4">
                           <div className="flex items-center text-xs font-bold text-muted-foreground bg-background/50 px-2 py-0.5 rounded-lg w-fit border border-secondary shadow-sm">
                             {getPaymentIcon(order.paymentType)}
                             {getPaymentLabel(order.paymentType)}
                           </div>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[9px] font-black bg-green-100 text-green-700 border border-green-200 uppercase tracking-tighter">
                            {order.status}
                          </span>
                        </td>
                      </tr>
                    )) : (
                      <tr>
                        <td colSpan={6} className="px-6 py-12 text-center text-muted-foreground">
                          <ShoppingBag className="h-10 w-10 mx-auto mb-2 opacity-20" />
                          <p>You haven't received any orders yet.</p>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default FarmerStudio;
