import React, { useState, useEffect } from 'react';
import api from '../lib/api';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/card';
import { Input } from '../components/ui/input';
import { ShoppingBag, Search, Mail, Calendar, ArrowLeft, Loader2, BadgeCheck } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface UserResponse {
  id: number;
  username: string;
  email: string;
  role: string;
  createdAt: string;
}

const AdminBuyers: React.FC = () => {
  const [buyers, setBuyers] = useState<UserResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const fetchBuyers = async () => {
      try {
        const response = await api.get('/admin/buyers');
        setBuyers(response.data);
      } catch (err) {
        console.error('Failed to fetch buyers', err);
      } finally {
        setLoading(false);
      }
    };
    fetchBuyers();
  }, []);

  const filteredBuyers = buyers.filter(b => 
    b.username.toLowerCase().includes(searchTerm.toLowerCase()) || 
    b.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="container py-8 space-y-8">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Button variant="ghost" size="icon" onClick={() => navigate('/admin')}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Buyer Directory</h1>
            <p className="text-muted-foreground mt-1">Monitor platform consumers and market activity</p>
          </div>
        </div>
        <div className="relative w-72">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input 
            placeholder="Search by name or email..." 
            className="pl-9"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {loading ? (
        <div className="flex h-64 items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      ) : (
        <Card className="border-none shadow-xl bg-white/50 backdrop-blur">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <ShoppingBag className="h-5 w-5 text-indigo-500" />
              <span>Registered Buyers ({buyers.length})</span>
            </CardTitle>
            <CardDescription>Comprehensive list of all registered buyers in the marketplace</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b text-muted-foreground text-left">
                    <th className="pb-4 font-semibold px-4">User</th>
                    <th className="pb-4 font-semibold px-4">Contact</th>
                    <th className="pb-4 font-semibold px-4">Join Date</th>
                    <th className="pb-4 font-semibold px-4">Status</th>
                    <th className="pb-4 font-semibold text-right px-4">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {filteredBuyers.map((buyer) => (
                    <tr key={buyer.id} className="group hover:bg-slate-50 transition-colors">
                      <td className="py-4 px-4">
                        <div className="flex items-center space-x-3">
                          <div className="h-9 w-9 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 font-bold">
                            {buyer.username.charAt(0).toUpperCase()}
                          </div>
                          <span className="font-bold text-slate-900">{buyer.username}</span>
                        </div>
                      </td>
                      <td className="py-4 px-4">
                        <div className="flex items-center text-muted-foreground">
                          <Mail className="h-3.5 w-3.5 mr-2" />
                          {buyer.email}
                        </div>
                      </td>
                      <td className="py-4 px-4">
                        <div className="flex items-center text-muted-foreground">
                          <Calendar className="h-3.5 w-3.5 mr-2" />
                          {new Date(buyer.createdAt).toLocaleDateString()}
                        </div>
                      </td>
                      <td className="py-4 px-4">
                        <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700">
                          <BadgeCheck className="h-3 w-3 mr-1" />
                          Active
                        </span>
                      </td>
                      <td className="py-4 text-right px-4">
                        <Button variant="ghost" size="sm" className="text-indigo-600 hover:text-indigo-600 hover:bg-indigo-50">
                          View Activity
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {filteredBuyers.length === 0 && (
                <div className="py-12 text-center">
                  <p className="text-muted-foreground">No buyers found matching your search.</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default AdminBuyers;
