import React, { useState, useEffect } from 'react';
import api from '../lib/api';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/card';
import { Input } from '../components/ui/input';
import { Users, Search, Mail, Calendar, ArrowLeft, Loader2, BadgeCheck } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface UserResponse {
  id: number;
  username: string;
  email: string;
  role: string;
  createdAt: string;
}

const AdminFarmers: React.FC = () => {
  const [farmers, setFarmers] = useState<UserResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const fetchFarmers = async () => {
      try {
        const response = await api.get('/admin/farmers');
        setFarmers(response.data);
      } catch (err) {
        console.error('Failed to fetch farmers', err);
      } finally {
        setLoading(false);
      }
    };
    fetchFarmers();
  }, []);

  const filteredFarmers = farmers.filter(f => 
    f.username.toLowerCase().includes(searchTerm.toLowerCase()) || 
    f.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="container py-8 space-y-8">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Button variant="ghost" size="icon" onClick={() => navigate('/admin')}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Farmer Directory</h1>
            <p className="text-muted-foreground mt-1">Manage and verify agricultural producers</p>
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
              <Users className="h-5 w-5 text-primary" />
              <span>Registered Farmers ({farmers.length})</span>
            </CardTitle>
            <CardDescription>Comprehensive list of all registered producers on the platform</CardDescription>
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
                  {filteredFarmers.map((farmer) => (
                    <tr key={farmer.id} className="group hover:bg-slate-50 transition-colors">
                      <td className="py-4 px-4">
                        <div className="flex items-center space-x-3">
                          <div className="h-9 w-9 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold">
                            {farmer.username.charAt(0).toUpperCase()}
                          </div>
                          <span className="font-bold text-slate-900">{farmer.username}</span>
                        </div>
                      </td>
                      <td className="py-4 px-4">
                        <div className="flex items-center text-muted-foreground">
                          <Mail className="h-3.5 w-3.5 mr-2" />
                          {farmer.email}
                        </div>
                      </td>
                      <td className="py-4 px-4">
                        <div className="flex items-center text-muted-foreground">
                          <Calendar className="h-3.5 w-3.5 mr-2" />
                          {new Date(farmer.createdAt).toLocaleDateString()}
                        </div>
                      </td>
                      <td className="py-4 px-4">
                        <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-700">
                          <BadgeCheck className="h-3 w-3 mr-1" />
                          Active
                        </span>
                      </td>
                      <td className="py-4 text-right px-4">
                        <Button variant="ghost" size="sm" className="text-primary hover:text-primary hover:bg-primary/5">
                          View Details
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {filteredFarmers.length === 0 && (
                <div className="py-12 text-center">
                  <p className="text-muted-foreground">No farmers found matching your search.</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default AdminFarmers;
