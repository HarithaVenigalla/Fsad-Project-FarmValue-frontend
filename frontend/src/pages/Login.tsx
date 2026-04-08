import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { Sprout, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const Login: React.FC = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [selectedRole, setSelectedRole] = useState('BUYER');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [loginRole, setLoginRole] = useState<string | null>(null);
  
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    
    try {
      const response = await axios.post('http://localhost:8083/api/v1/auth/login', {
        username,
        password
      });
      
      const userData = response.data;
      
      // Role Validation for better UX
      if (userData.role !== selectedRole && userData.role !== 'ADMIN') {
        setError(`This account is registered as a ${userData.role.toLowerCase()}. Please select the correct tab above.`);
        setIsLoading(false);
        return;
      }

      setLoginRole(userData.role);
      
      // Delay for UX to show the role confirmation
      await new Promise(resolve => setTimeout(resolve, 1200));
      
      login(userData);
      
      if (userData.role === 'ADMIN') navigate('/admin');
      else if (userData.role === 'FARMER') navigate('/farmer');
      else navigate('/marketplace');
    } catch (err: any) {
      setError('Invalid username or password');
      setIsLoading(false);
    }
  };

  const getRoleTheme = () => {
    switch(selectedRole) {
      case 'ADMIN': return 'border-t-indigo-500 text-indigo-600 bg-indigo-50/50';
      case 'FARMER': return 'border-t-emerald-500 text-emerald-600 bg-emerald-50/50';
      default: return 'border-t-primary text-primary bg-primary/5';
    }
  };

  return (
    <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center bg-muted/30 p-4 font-serif py-12">
      <div className="w-full max-w-md relative">
        {/* Role Tabs */}
        <div className="flex p-1 bg-white/50 backdrop-blur-sm rounded-t-2xl border-x border-t shadow-sm">
          {['BUYER', 'FARMER', 'ADMIN'].map((role) => (
            <button
              key={role}
              type="button"
              onClick={() => {
                setSelectedRole(role);
                setError('');
              }}
              className={`flex-1 py-3 text-xs font-black tracking-widest uppercase transition-all rounded-xl ${
                selectedRole === role 
                ? 'bg-white shadow-md text-primary scale-105 z-10' 
                : 'text-muted-foreground hover:text-foreground hover:bg-white/30'
              }`}
            >
              {role}
            </button>
          ))}
        </div>

        <Card className={`shadow-2xl border-none pt-2 rounded-t-none transition-all duration-500 ${getRoleTheme()}`}>
          {loginRole && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="absolute inset-0 z-50 bg-primary/95 flex flex-col items-center justify-center text-white rounded-2xl"
            >
              <div className="p-4 bg-white/20 rounded-full mb-4 animate-bounce">
                <Sprout className="h-12 w-12" />
              </div>
              <h2 className="text-3xl font-bold tracking-tight mb-2">Authenticated</h2>
              <p className="text-lg opacity-90">Redirecting to <span className="font-black uppercase tracking-widest bg-white/20 px-3 py-1 rounded ml-1">{loginRole}</span> portal</p>
            </motion.div>
          )}

          <CardHeader className="space-y-1 flex flex-col items-center pt-8">
            <div className={`p-4 rounded-full mb-4 transition-colors duration-500 ${
              selectedRole === 'ADMIN' ? 'bg-indigo-100/50' : 
              selectedRole === 'FARMER' ? 'bg-emerald-100/50' : 'bg-primary/10'
            }`}>
              <Sprout className={`h-10 w-10 ${
                selectedRole === 'ADMIN' ? 'text-indigo-600' : 
                selectedRole === 'FARMER' ? 'text-emerald-600' : 'text-primary'
              }`} />
            </div>
            <CardTitle className="text-3xl font-black">
              {selectedRole.charAt(0) + selectedRole.slice(1).toLowerCase()} Portal
            </CardTitle>
            <CardDescription className="text-center max-w-[250px]">
              Secure sign-in for registered {selectedRole === 'BUYER' ? 'consumers' : selectedRole === 'FARMER' ? 'producers' : 'administrators'}
            </CardDescription>
          </CardHeader>
          <form onSubmit={handleSubmit}>
            <CardContent className="space-y-6 px-8">
              <AnimatePresence mode="wait">
                {error && (
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="text-xs font-bold text-destructive bg-destructive/5 border border-destructive/20 p-3 rounded-xl flex items-start gap-3"
                  >
                    <span>⚠️</span>
                    {error}
                  </motion.div>
                )}
              </AnimatePresence>
              
              <div className="space-y-2">
                <Label htmlFor="username" className="text-[10px] uppercase tracking-tighter font-black opacity-50 ml-1">Account Username</Label>
                <Input 
                  id="username" 
                  placeholder="Enter username..." 
                  className="bg-muted/30 border-none h-12 focus-visible:ring-primary/20"
                  value={username}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setUsername(e.target.value)}
                  required 
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password" title="password" className="text-[10px] uppercase tracking-tighter font-black opacity-50 ml-1">Secure Password</Label>
                <Input 
                  id="password" 
                  type="password" 
                  autoComplete="current-password"
                  className="bg-muted/30 border-none h-12 focus-visible:ring-primary/20"
                  value={password}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setPassword(e.target.value)}
                  required 
                />
              </div>
            </CardContent>
            <CardFooter className="flex flex-col space-y-6 pb-10 px-8 pt-4">
              <Button 
                className={`w-full h-12 text-sm font-black tracking-widest shadow-lg shadow-primary/20 hover:scale-[1.02] transition-transform ${
                  selectedRole === 'ADMIN' ? 'bg-indigo-600 hover:bg-indigo-700 shadow-indigo-600/20' : 
                  selectedRole === 'FARMER' ? 'bg-emerald-600 hover:bg-emerald-700 shadow-emerald-600/20' : ''
                }`} 
                type="submit" 
                disabled={isLoading}
              >
                {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                {isLoading ? 'VERIFYING...' : `SIGN IN AS ${selectedRole}`}
              </Button>
              <div className="text-xs text-center text-muted-foreground font-medium">
                New to AgriValue?{' '}
                <Link to="/register" className="text-primary font-black hover:underline underline-offset-4">
                  Create Producer/Buyer Account
                </Link>
              </div>
            </CardFooter>
          </form>
        </Card>
      </div>
    </div>
  );
};

export default Login;
