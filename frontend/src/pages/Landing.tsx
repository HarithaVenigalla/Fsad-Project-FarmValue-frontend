import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Sprout, ShieldCheck, Zap, Globe, ArrowRight, BarChart3, Users2, ShoppingBag, LayoutDashboard } from 'lucide-react';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const Landing: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  React.useEffect(() => {
    if (user) {
      if (user.role === 'ADMIN') navigate('/admin');
      else if (user.role === 'FARMER') navigate('/farmer');
      else navigate('/marketplace');
    }
  }, [user, navigate]);
  return (
    <div className="flex flex-col min-h-[calc(100vh-4rem)]">
      {/* Hero Section */}
      <section className="relative py-20 lg:py-32 overflow-hidden border-b bg-emerald-950 text-white">
        <div className="absolute inset-0 bg-[url('file:///C:/Users/harit/.gemini/antigravity/brain/6cae36ed-b1bf-4bc2-9a2f-27a862e28fca/agri_hero_premium_1774752883818.png')] bg-cover bg-center mix-blend-overlay opacity-30"></div>
        <div className="container relative z-10 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <motion.div 
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
            className="space-y-6"
          >
            <div className="inline-flex items-center px-3 py-1 bg-emerald-500/20 rounded-full border border-emerald-500/30 text-emerald-400 text-sm font-semibold">
              <Sprout className="h-4 w-4 mr-2" />
              The Future of Agribusiness
            </div>
            <h1 className="text-4xl lg:text-6xl font-serif font-extrabold tracking-tight leading-tight">
              Revolutionizing <span className="text-emerald-400">Agri-Ecosystems</span> with Technology.
            </h1>
            <p className="text-lg font-serif text-emerald-100/80 max-w-lg leading-relaxed">
              AgriValue provides an integrated digital infrastructure that streamlines agricultural trade, enhances transparency, and enables efficient decision-making through advanced analytics.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 pt-4">
              <Link to="/marketplace">
                <Button size="lg" className="bg-emerald-500 hover:bg-emerald-600 text-white border-0 h-14 px-8 text-md font-bold w-full sm:w-auto">
                  Explore Marketplace
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </Link>

            </div>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1 }}
            className="hidden lg:block relative"
          >
            <div className="relative rounded-2xl overflow-hidden border border-emerald-500/20 shadow-2xl">
              <img 
                src="https://images.unsplash.com/photo-1523348837708-15d4a09cfac2?w=800&h=600&fit=crop" 
                alt="Agri Dashboard Preview" 
                className="w-full h-auto"
              />

            </div>
          </motion.div>
        </div>
      </section>

      {/* Roles Section */}
      <section className="py-24 bg-white">
        <div className="container">
          <div className="text-center max-w-3xl mx-auto mb-16 space-y-4">
            <h2 className="text-4xl font-bold tracking-tight text-slate-900">One Platform, Three Ecosystems</h2>
            <p className="text-lg text-slate-600">Tailored experiences for every stakeholder in the agricultural supply chain.</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <motion.div whileHover={{ y: -10 }} className="p-8 rounded-2xl bg-slate-50 border border-slate-100 space-y-4">
              <div className="h-12 w-12 rounded-xl bg-blue-500/10 flex items-center justify-center">
                <BarChart3 className="h-6 w-6 text-blue-600" />
              </div>
              <h3 className="text-xl font-bold">Admin Console</h3>
              <p className="text-slate-600">Advanced analytics, user oversight, and platform health metrics in real-time.</p>
            </motion.div>
            
            <motion.div whileHover={{ y: -10 }} className="p-8 rounded-2xl bg-slate-50 border border-slate-100 space-y-4">
              <div className="h-12 w-12 rounded-xl bg-emerald-500/10 flex items-center justify-center">
                <Users2 className="h-6 w-6 text-emerald-600" />
              </div>
              <h3 className="text-xl font-bold">Farmer Studio</h3>
              <p className="text-slate-600">Inventory management, dynamic pricing, and direct sales tools for producers.</p>
            </motion.div>
            
            <motion.div whileHover={{ y: -10 }} className="p-8 rounded-2xl bg-slate-50 border border-slate-100 space-y-4">
              <div className="h-12 w-12 rounded-xl bg-amber-500/10 flex items-center justify-center">
                <ShoppingBag className="h-6 w-6 text-amber-600" />
              </div>
              <h3 className="text-xl font-bold">Buyer Marketplace</h3>
              <p className="text-slate-600">Premium produce search, secure checkout, and order tracking for wholesalers.</p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-auto border-t bg-slate-50 py-12">
        <div className="container flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center space-x-2">
            <Sprout className="h-6 w-6 text-emerald-600" />
            <span className="text-lg font-bold">AgriValue</span>
          </div>
          <p className="text-slate-500 text-sm">© 2026 AgriValue Platform. All rights reserved.</p>
          <div className="flex gap-6 text-sm font-medium text-slate-600">
            <a href="#" className="hover:text-emerald-600">Terms</a>
            <a href="#" className="hover:text-emerald-600">Privacy</a>
            <a href="#" className="hover:text-emerald-600">Support</a>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Landing;
