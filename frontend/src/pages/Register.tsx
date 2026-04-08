import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { Sprout, Loader2 } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'; // Manual import for select next

const Register: React.FC = () => {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('BUYER');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [passwordRequirements, setPasswordRequirements] = useState({
    length: false,
    uppercase: false,
    number: false,
    special: false
  });
  
  const { login } = useAuth();
  const navigate = useNavigate();

  const validatePassword = (pass: string) => {
    setPasswordRequirements({
      length: pass.length >= 8,
      uppercase: /[A-Z]/.test(pass),
      number: /[0-9]/.test(pass),
      special: /[@$!%*?&#^]/.test(pass)
    });
  };

  const isPasswordValid = 
    passwordRequirements.length && 
    passwordRequirements.uppercase && 
    passwordRequirements.number && 
    passwordRequirements.special;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!isPasswordValid) {
      setError('Please satisfy all password requirements');
      return;
    }

    setIsLoading(true);
    setError('');
    
    try {
      const response = await axios.post('http://localhost:8083/api/v1/auth/register', {
        username,
        email,
        password,
        role
      });
      login(response.data);
      navigate('/');
    } catch (err: any) {
      if (err.response && err.response.data && err.response.data.error) {
        setError(err.response.data.error);
      } else {
        setError('Registration failed. Username or email might already be taken.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex h-[calc(100-4rem)] items-center justify-center bg-muted/50 p-4">
      <Card className="w-full max-w-md shadow-xl border-t-4 border-t-primary">
        <CardHeader className="space-y-1 flex flex-col items-center">
          <div className="p-3 bg-primary/10 rounded-full mb-2">
            <Sprout className="h-8 w-8 text-primary" />
          </div>
          <CardTitle className="text-2xl">Create an account</CardTitle>
          <CardDescription>
            Join the AgriValue network today
          </CardDescription>
        </CardHeader>
        <form onSubmit={handleSubmit}>
          <CardContent className="space-y-4">
            {error && <div className="text-sm font-medium text-destructive bg-destructive/10 p-2 rounded">{error}</div>}
            <div className="space-y-2">
              <Label htmlFor="username">Username</Label>
              <Input id="username" placeholder="johndoe" value={username} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setUsername(e.target.value)} required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" placeholder="john@example.com" value={email} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setEmail(e.target.value)} required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input 
                id="password" 
                type="password" 
                value={password} 
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                  setPassword(e.target.value);
                  validatePassword(e.target.value);
                }} 
                required 
              />
              <div className="grid grid-cols-2 gap-2 mt-2">
                <p className={`text-xs flex items-center ${passwordRequirements.length ? 'text-primary' : 'text-muted-foreground'}`}>
                  <span className={`w-1.5 h-1.5 rounded-full mr-2 ${passwordRequirements.length ? 'bg-primary' : 'bg-muted-foreground/30'}`} />
                  Min. 8 characters
                </p>
                <p className={`text-xs flex items-center ${passwordRequirements.uppercase ? 'text-primary' : 'text-muted-foreground'}`}>
                  <span className={`w-1.5 h-1.5 rounded-full mr-2 ${passwordRequirements.uppercase ? 'bg-primary' : 'bg-muted-foreground/30'}`} />
                  Any one Capital Case
                </p>
                <p className={`text-xs flex items-center ${passwordRequirements.number ? 'text-primary' : 'text-muted-foreground'}`}>
                  <span className={`w-1.5 h-1.5 rounded-full mr-2 ${passwordRequirements.number ? 'bg-primary' : 'bg-muted-foreground/30'}`} />
                  Any one Number
                </p>
                <p className={`text-xs flex items-center ${passwordRequirements.special ? 'text-primary' : 'text-muted-foreground'}`}>
                  <span className={`w-1.5 h-1.5 rounded-full mr-2 ${passwordRequirements.special ? 'bg-primary' : 'bg-muted-foreground/30'}`} />
                  Any one Special Case
                </p>
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="role">Role</Label>
              <select 
                id="role" 
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                value={role}
                onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setRole(e.target.value)}
              >
                <option value="BUYER">Buyer</option>
                <option value="FARMER">Farmer</option>
                <option value="ADMIN">Admin</option>
              </select>
            </div>
          </CardContent>
          <CardFooter className="flex flex-col space-y-4">
            <Button className="w-full" type="submit" disabled={isLoading}>
              {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Sign Up
            </Button>
            <div className="text-sm text-center text-muted-foreground">
              Already have an account?{' '}
              <Link to="/login" className="text-primary hover:underline underline-offset-4">
                Sign in
              </Link>
            </div>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
};

export default Register;
