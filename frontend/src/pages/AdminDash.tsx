import React, { useState, useEffect } from 'react';
import api from '../lib/api';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Users, Package, ShoppingCart, DollarSign, TrendingUp, PieChart as PieChartIcon, BarChart as BarChartIcon, Loader2, Trash2, AlertTriangle } from 'lucide-react';
import { Button } from '../components/ui/button';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend, BarChart, Bar } from 'recharts';

interface Stats {
  totalUsers: number;
  totalBuyers: number;
  totalFarmers: number;
  totalProducts: number;
  totalOrders: number;
  totalRevenue: number;
  categoryDistribution: Record<string, number>;
}

interface UserResponse {
  id: number;
  username: string;
  email: string;
  role: string;
  createdAt: string;
}

interface ProductResponse {
  id: number;
  name: string;
  category: string;
  price: number;
  stock: number;
  farmerUsername: string;
}

const AdminDash: React.FC = () => {
  const [stats, setStats] = useState<Stats | null>(null);
  const [farmers, setFarmers] = useState<UserResponse[]>([]);
  const [buyers, setBuyers] = useState<UserResponse[]>([]);
  const [products, setProducts] = useState<ProductResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<number | null>(null);
  const [bulkLoading, setBulkLoading] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);
  const [confirmBulkDelete, setConfirmBulkDelete] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [statsRes, farmersRes, buyersRes, productsRes] = await Promise.all([
          api.get('/admin/stats'),
          api.get('/admin/farmers'),
          api.get('/admin/buyers'),
          api.get('/products/public')
        ]);
        setStats(statsRes.data);
        setFarmers(farmersRes.data);
        setBuyers(buyersRes.data);
        setProducts(productsRes.data);
      } catch (err) {
        console.error('Failed to fetch admin data', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleDeleteProduct = async (id: number) => {
    setActionLoading(id);
    try {
      await api.delete(`/admin/products/${id}`);
      setProducts(products.filter(p => p.id !== id));
      if (stats) {
        setStats({
          ...stats,
          totalProducts: stats.totalProducts - 1
        });
      }
    } catch (err) {
      console.error('Failed to delete product', err);
      alert('Failed to delete product.');
    } finally {
      setActionLoading(null);
      setConfirmDeleteId(null);
    }
  };

  const handleDeleteAll = async () => {
    setBulkLoading(true);
    try {
      await api.delete('/admin/products');
      setProducts([]);
      if (stats) {
        setStats({
          ...stats,
          totalProducts: 0
        });
      }
    } catch (err) {
      console.error('Failed to delete all products', err);
      alert('Failed to delete all products.');
    } finally {
      setBulkLoading(false);
      setConfirmBulkDelete(false);
    }
  };

  const COLORS = ['#10b981', '#f59e0b', '#3b82f6', '#8b5cf6', '#ef4444'];

  const categoryData = stats ? Object.entries(stats.categoryDistribution).map(([name, value]) => ({ name, value })) : [];

  const revenueData = [
    { name: 'Jan', value: 4000 },
    { name: 'Feb', value: 3000 },
    { name: 'Mar', value: 5000 },
    { name: 'Apr', value: 4500 },
    { name: 'May', value: 6000 },
    { name: 'Jun', value: stats?.totalRevenue || 0 },
  ];

  if (loading) return <div className="flex h-96 items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;

  return (
    <div className="container py-8 space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Admin Dashboard</h1>
        <p className="text-muted-foreground mt-1">Platform analytics and oversight</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="border-l-4 border-l-blue-500 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-sm font-medium text-blue-600">Registered Buyers</CardTitle>
            <Users className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-extrabold">{stats?.totalBuyers}</div>
            <p className="text-[10px] uppercase font-bold text-muted-foreground mt-1">Active Consumers</p>
          </CardContent>
        </Card>
        <Card className="border-l-4 border-l-indigo-500 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-sm font-medium text-indigo-600">Registered Farmers</CardTitle>
            <Users className="h-4 w-4 text-indigo-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-extrabold">{stats?.totalFarmers}</div>
            <p className="text-[10px] uppercase font-bold text-muted-foreground mt-1">Active Producers</p>
          </CardContent>
        </Card>
        <Card className="border-l-4 border-l-emerald-500">
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">₹{stats?.totalRevenue.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground">+12.5% from last month</p>
          </CardContent>
        </Card>
        <Card className="border-l-4 border-l-amber-500">
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-sm font-medium">Active Products</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.totalProducts}</div>
            <p className="text-xs text-muted-foreground">+14 new this week</p>
          </CardContent>
        </Card>
        <Card className="border-l-4 border-l-purple-500">
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-sm font-medium">Total Orders</CardTitle>
            <ShoppingCart className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.totalOrders}</div>
            <p className="text-xs text-muted-foreground">+8 pending fulfillment</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-7 gap-6">
        <Card className="col-span-1 lg:col-span-4 shadow-md">
          <CardHeader className="flex flex-row items-center">
            <div className="flex-1">
              <CardTitle>Real Time Analysis</CardTitle>
              <CardDescription>Monthly revenue growth throughout the year</CardDescription>
            </div>
            <TrendingUp className="h-4 w-4 text-emerald-500" />
          </CardHeader>
          <CardContent className="h-[300px]">
             <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={revenueData}>
                  <defs>
                    <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#64748B', fontSize: 12}} />
                  <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748B', fontSize: 12}} />
                  <Tooltip 
                    contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}}
                    itemStyle={{color: '#10b981', fontWeight: 'bold'}}
                  />
                  <Area type="monotone" dataKey="value" stroke="#10b981" strokeWidth={3} fillOpacity={1} fill="url(#colorRevenue)" />
                </AreaChart>
             </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="col-span-1 lg:col-span-3 shadow-md">
          <CardHeader className="flex flex-row items-center">
             <div className="flex-1">
              <CardTitle>Real Time Analysis</CardTitle>
              <CardDescription>Product breakdown by agricultural type</CardDescription>
            </div>
            <PieChartIcon className="h-4 w-4 text-amber-500" />
          </CardHeader>
          <CardContent className="h-[300px]">
             <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={categoryData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {categoryData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend verticalAlign="bottom" height={36} />
                </PieChart>
             </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <Card className="shadow-lg border-t-4 border-t-red-500">
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle className="text-xl flex items-center gap-2">
              <Package className="h-5 w-5 text-red-500" />
              Product Management
            </CardTitle>
            <CardDescription>Oversee and manage platform inventory</CardDescription>
          </div>
          <Button 
            variant="destructive" 
            size="sm" 
            id="delete-all-btn"
            onClick={() => setConfirmBulkDelete(true)}
            disabled={bulkLoading || products.length === 0}
            className="font-bold"
          >
            {bulkLoading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Trash2 className="h-4 w-4 mr-2" />}
            Delete All Products
          </Button>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-muted-foreground uppercase bg-muted/50">
                <tr>
                  <th className="px-4 py-3 font-semibold">ID</th>
                  <th className="px-4 py-3 font-semibold">Product Name</th>
                  <th className="px-4 py-3 font-semibold">Category</th>
                  <th className="px-4 py-3 font-semibold">Farmer</th>
                  <th className="px-4 py-3 font-semibold">Price</th>
                  <th className="px-4 py-3 font-semibold">Stock</th>
                  <th className="px-4 py-3 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {products.length > 0 ? (
                  products.map((product) => (
                    <tr key={product.id} className="hover:bg-muted/30 transition-colors">
                      <td className="px-4 py-3 font-mono text-xs text-muted-foreground">#{product.id}</td>
                      <td className="px-4 py-3 font-medium">{product.name}</td>
                      <td className="px-4 py-3 text-muted-foreground">{product.category}</td>
                      <td className="px-4 py-3">
                        <span className="bg-blue-50 text-blue-700 px-2 py-0.5 rounded text-xs font-semibold">
                          {product.farmerUsername}
                        </span>
                      </td>
                      <td className="px-4 py-3 font-bold">₹{product.price.toFixed(2)}</td>
                      <td className="px-4 py-3">
                        <span className={`font-mono ${product.stock < 10 ? 'text-red-500' : 'text-emerald-500'}`}>
                          {product.stock} units
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <Button
                          variant="ghost"
                          size="icon"
                          id={`delete-btn-${product.id}`}
                          className="h-8 w-8 text-red-500 hover:text-red-600 hover:bg-red-50"
                          onClick={() => setConfirmDeleteId(product.id)}
                          disabled={actionLoading === product.id}
                        >
                          {actionLoading === product.id ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            <Trash2 className="h-4 w-4" />
                          )}
                        </Button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={7} className="px-4 py-8 text-center text-muted-foreground">
                      <div className="flex flex-col items-center gap-2">
                        <Package className="h-8 w-8 opacity-20" />
                        <p>No active products found on the platform.</p>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Confirmation Modals */}
      {confirmDeleteId && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in duration-200">
          <Card className="max-w-md w-full shadow-2xl border-t-4 border-t-red-500 transform scale-100 animate-in zoom-in-95 duration-200">
            <CardHeader>
              <div className="flex items-center gap-3 text-red-600 mb-2">
                <div className="p-2 bg-red-50 rounded-full">
                  <AlertTriangle className="h-6 w-6" />
                </div>
                <CardTitle>Delete Product?</CardTitle>
              </div>
              <CardDescription className="text-base">
                Are you sure you want to remove <span className="font-bold text-foreground">"{products.find(p => p.id === confirmDeleteId)?.name}"</span>? 
                This will prevent users from purchasing it.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex justify-end gap-3 pt-4 border-t">
              <Button variant="outline" onClick={() => setConfirmDeleteId(null)}>Cancel</Button>
              <Button 
                variant="destructive" 
                id="modal-confirm-delete"
                onClick={() => handleDeleteProduct(confirmDeleteId)}
                className="px-6"
              >
                Yes, Delete
              </Button>
            </CardContent>
          </Card>
        </div>
      )}

      {confirmBulkDelete && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4 animate-in fade-in duration-300">
          <Card className="max-w-lg w-full shadow-2xl border-2 border-red-600 bg-red-50 transform scale-100 animate-in zoom-in-95 duration-300">
            <CardHeader className="text-center">
              <div className="mx-auto p-4 bg-red-100 rounded-full w-fit mb-4">
                <Trash2 className="h-12 w-12 text-red-600" />
              </div>
              <CardTitle className="text-2xl font-black text-red-700">CRITICAL ACTION REQUIRED</CardTitle>
              <CardDescription className="text-red-900 font-medium py-2">
                You are about to <span className="underline decoration-double">DELETE ALL ACTIVE PRODUCTS</span> from the AgriValue platform. 
                This action is irreversible and will halt all active listings.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-4 items-center pb-8">
              <p className="text-xs text-red-600 font-bold uppercase tracking-widest bg-red-100 px-4 py-1 rounded">Confirmation Required</p>
              <div className="flex gap-4 w-full justify-center mt-4">
                <Button variant="outline" className="flex-1 bg-white border-red-200" onClick={() => setConfirmBulkDelete(false)}>Abondon Action</Button>
                <Button 
                  variant="destructive" 
                  id="modal-confirm-bulk"
                  className="flex-1 bg-red-700 hover:bg-red-800 font-black"
                  onClick={handleDeleteAll}
                >
                  I UNDERSTAND, DELETE ALL
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
};

export default AdminDash;
