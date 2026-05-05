import React, { useState, useEffect, useMemo } from 'react';
import { 
  Database, 
  Rocket, 
  Smartphone, 
  Lightbulb, 
  Clock, 
  Lock, 
  Phone, 
  Mail, 
  ArrowRight, 
  User, 
  ShoppingBag, 
  CheckCircle, 
  XCircle, 
  RefreshCcw,
  Search,
  Filter,
  Package,
  Menu,
  X,
  ChevronRight,
  TrendingUp,
  CreditCard,
  History,
  Sun,
  Moon,
  Trash2
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  db, 
  auth, 
  signInAnonymously, 
  signInWithPopup, 
  googleProvider 
} from './firebase';
import { onSnapshot, collection, query, orderBy, limit, where, documentId } from 'firebase/firestore';
import { onAuthStateChanged } from 'firebase/auth';
import { 
  Bundle, 
  Order, 
  Network, 
  OrderStatus 
} from './types';
import { 
  MOCK_BUNDLES, 
  validateNetwork, 
  createOrder, 
  updateOrderStatus, 
  simulateVendorProcess,
  NETWORK_PREFIXES,
  cancelOrder,
  ensureAdmin
} from './api';

// --- Components ---

const Navbar = ({ onAdminToggle, isAdmin, isDark, toggleTheme, user }: { onAdminToggle: () => void, isAdmin: boolean, isDark: boolean, toggleTheme: () => void, user: any }) => {
  const [isOpen, setIsOpen] = useState(false);

  const handleAdminClick = async () => {
    if (!user || user.isAnonymous) {
      try {
        const result = await signInWithPopup(auth, googleProvider);
        if (result.user.email) {
          await ensureAdmin(result.user.uid, result.user.email);
        }
      } catch (err) {
        console.error("Login failed", err);
      }
    }
    onAdminToggle();
  };

  return (
    <nav className="fixed top-0 w-full z-50 bg-white dark:bg-slate-900 shadow-sm px-4 md:px-8 h-16 flex items-center justify-between border-b dark:border-slate-800 transition-colors">
      <div className="flex items-center gap-2">
        <div className="bg-blue-600 text-white w-10 h-10 rounded-lg flex items-center justify-center font-bold text-xl">MS</div>
        <h1 className="text-xl font-bold text-slate-800 dark:text-white hidden sm:block">Megabyte Station</h1>
      </div>

      <div className="hidden md:flex items-center gap-6">
        <a href="#buy-data" className="text-slate-600 dark:text-slate-400 hover:text-blue-600 transition-colors">Buy Data</a>
        <a href="#about" className="text-slate-600 dark:text-slate-400 hover:text-blue-600 transition-colors">About Us</a>
        <a href="#contact" className="text-slate-600 dark:text-slate-400 hover:text-blue-600 transition-colors">Contact</a>
        
        <button 
          onClick={toggleTheme}
          className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-400 transition-colors"
        >
          {isDark ? <Sun size={20} /> : <Moon size={20} />}
        </button>

        <button 
          onClick={handleAdminClick}
          className="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 px-4 py-2 rounded-full text-sm font-medium hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors flex items-center gap-2"
        >
          <User size={16} />
          {isAdmin ? 'Exit Admin' : 'Admin Login'}
        </button>
      </div>

      <div className="flex items-center gap-2 md:hidden">
        <button 
          onClick={toggleTheme}
          className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-400 transition-colors"
        >
          {isDark ? <Sun size={20} /> : <Moon size={20} />}
        </button>
        <button className="text-slate-600 dark:text-slate-400" onClick={() => setIsOpen(!isOpen)}>
          {isOpen ? <X /> : <Menu />}
        </button>
      </div>

      <AnimatePresence>
        {isOpen && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="absolute top-16 left-0 w-full bg-white dark:bg-slate-900 border-t dark:border-slate-800 p-4 flex flex-col gap-4 shadow-lg md:hidden"
          >
            <a href="#buy-data" onClick={() => setIsOpen(false)} className="text-slate-600 dark:text-slate-400 py-2">Buy Data</a>
            <a href="#about" onClick={() => setIsOpen(false)} className="text-slate-600 dark:text-slate-400 py-2">About Us</a>
            <a href="#contact" onClick={() => setIsOpen(false)} className="text-slate-600 dark:text-slate-400 py-2">Contact</a>
            <button 
              onClick={() => { onAdminToggle(); setIsOpen(false); }}
              className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium"
            >
              {isAdmin ? 'Exit Admin' : 'Admin Login'}
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

const Footer = () => (
  <footer className="bg-slate-900 text-slate-400 py-12 px-4 md:px-8" id="contact">
    <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8">
      <div>
        <h2 className="text-white font-bold text-xl mb-4">Megabyte Station</h2>
        <p className="text-sm">Ghana's most reliable data bundle vendor. Get connected in minutes.</p>
        <div className="flex gap-4 mt-6">
          <a href="#" className="hover:text-white transition-colors"><Smartphone size={20} /></a>
          <a href="#" className="hover:text-white transition-colors"><Mail size={20} /></a>
        </div>
      </div>
      <div>
        <h3 className="text-white font-semibold mb-4">Working Hours</h3>
        <ul className="text-sm space-y-2">
          <li>Mon - Sat: 7:00 AM - 10:00 PM</li>
          <li>Sunday: 8:00 AM - 9:00 PM</li>
        </ul>
      </div>
      <div>
        <h3 className="text-white font-semibold mb-4">Need Help?</h3>
        <p className="text-sm mb-4">Contact our 24/7 customer service</p>
        <a href="tel:+233506932474" className="text-blue-400 text-lg font-bold">+233 506 932 474</a>
      </div>
    </div>
    <div className="max-w-7xl mx-auto mt-12 pt-8 border-t border-slate-800 text-center text-xs">
      &copy; {new Date().getFullYear()} Megabyte Station. All Rights Reserved. Powered by braingate.
    </div>
  </footer>
);

// --- Main App ---

export default function App() {
  const [isAdminView, setIsAdminView] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('theme') === 'dark' || 
        (!localStorage.getItem('theme') && window.matchMedia('(prefers-color-scheme: dark)').matches);
    }
    return false;
  });
  const [selectedNetwork, setSelectedNetwork] = useState<Network | null>(null);
  
  // Theme effect
  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [isDarkMode]);

  const toggleTheme = () => setIsDarkMode(!isDarkMode);

  const [selectedBundle, setSelectedBundle] = useState<Bundle | null>(null);
  const [phoneNumber, setPhoneNumber] = useState('');
  const [phoneError, setPhoneError] = useState('');
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [isSummaryOpen, setIsSummaryOpen] = useState(false);
  const [isPaymentProcessing, setIsPaymentProcessing] = useState(false);
  const [orderId, setOrderId] = useState<string | null>(null);
  const [recentOrders, setRecentOrders] = useState<Order[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [user, setUser] = useState<any>(null);

  // Auth Effect
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (u) => {
      if (u) {
        setUser(u);
      } else {
        try {
          await signInAnonymously(auth);
        } catch (err: any) {
          if (err.code === 'auth/admin-restricted-operation') {
            console.error("Anonymous authentication is not enabled in Firebase Console. Please enable it under Authentication > Sign-in method.");
          } else {
            console.error("Auth error:", err);
          }
        }
      }
    });
    return () => unsubscribe();
  }, []);

  // Fetch recent orders
  useEffect(() => {
    if (!user) return;
    
    let q;
    if (isAdminView) {
      q = query(collection(db, 'orders'), orderBy('createdAt', 'desc'), limit(50));
    } else {
      q = query(
        collection(db, 'orders'), 
        where('userId', '==', user.uid),
        orderBy('createdAt', 'desc'),
        limit(10)
      );
    }

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const orders = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Order));
      setRecentOrders(orders);
    }, (error) => {
      console.error("Orders listener error:", error);
      if (error.code === 'permission-denied') {
        // Most likely missing internal index for the userId query
        // In a real app the user would follow the link in the console to create it
        setRecentOrders([]);
      }
    });

    return () => unsubscribe();
  }, [isAdminView, user?.uid, orderId]);

  // Filter bundles based on search
  const filteredBundles = useMemo(() => {
    let bundles = MOCK_BUNDLES;
    if (selectedNetwork) {
      bundles = bundles.filter(b => b.network === selectedNetwork);
    }
    if (searchTerm) {
      bundles = bundles.filter(b => 
        b.package.toLowerCase().includes(searchTerm.toLowerCase()) ||
        b.network.toLowerCase().includes(searchTerm.toLowerCase()) ||
        b.price.toString().includes(searchTerm)
      );
    }
    return bundles;
  }, [selectedNetwork, searchTerm]);

  const handleBuy = (bundle: Bundle) => {
    setSelectedBundle(bundle);
    setSelectedNetwork(bundle.network);
    setIsCheckoutOpen(true);
  };

  const handleNextToSummary = () => {
    if (!phoneNumber) {
      setPhoneError('Please enter a phone number');
      return;
    }
    if (!selectedBundle) return;
    
    if (validateNetwork(phoneNumber, selectedBundle.network)) {
      setPhoneError('');
      setIsCheckoutOpen(false);
      setIsSummaryOpen(true);
    } else {
      setPhoneError(`Number does not match ${selectedBundle.network} network`);
    }
  };

  const handleProceedToPayment = async () => {
    if (!selectedBundle) return;
    setIsPaymentProcessing(true);
    
    try {
      const newOrderId = await createOrder({
        phoneNumber,
        bundleId: selectedBundle.id,
        network: selectedBundle.network,
        package: selectedBundle.package,
        price: selectedBundle.price,
        fee: 0.5, // 50 pesewas fee
        total: selectedBundle.price + 0.5,
        status: 'pending_payment',
      });
      setOrderId(newOrderId);

      // Simulate Paystack Redirect -> Payment Completion
      setTimeout(async () => {
        await updateOrderStatus(newOrderId, 'payment_completed', {
          paymentReference: `PAY-${Math.random().toString(36).substring(7).toUpperCase()}`
        });
        setIsPaymentProcessing(false);
        setIsSummaryOpen(false);
        
        // Start Vendor Processing
        simulateVendorProcess(newOrderId, selectedBundle.network);
      }, 3000);
    } catch (err) {
      console.error(err);
      setIsPaymentProcessing(false);
    }
  };

  return (
    <div className={`min-h-screen transition-colors ${isDarkMode ? 'dark bg-slate-950' : 'bg-slate-50'}`}>
      <Navbar onAdminToggle={() => setIsAdminView(!isAdminView)} isAdmin={isAdminView} isDark={isDarkMode} toggleTheme={toggleTheme} user={user} />

      {isAdminView ? (
        <div className="pt-20 pb-12 px-4 md:px-8">
          <div className="max-w-7xl mx-auto">
            <div className="flex items-center justify-between mb-8">
              <h1 className="text-3xl font-bold text-slate-800 dark:text-white">Admin Dashboard</h1>
              <div className="flex gap-4">
                 <div className="bg-white dark:bg-slate-900 p-4 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800 flex items-center gap-3">
                    <TrendingUp className="text-green-500" />
                    <div>
                      <p className="text-xs text-slate-500 font-medium tracking-tight">Daily Revenue</p>
                      <p className="text-lg font-bold dark:text-white">GHS 1,240.00</p>
                    </div>
                 </div>
                 <div className="bg-white dark:bg-slate-900 p-4 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800 flex items-center gap-3">
                    <ShoppingBag className="text-blue-500" />
                    <div>
                      <p className="text-xs text-slate-500 font-medium tracking-tight">Pending Orders</p>
                      <p className="text-lg font-bold dark:text-white">{recentOrders.filter(o => o.status !== 'completed').length}</p>
                    </div>
                 </div>
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 overflow-hidden">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-800">
                    <th className="p-4 text-sm font-semibold text-slate-600 dark:text-slate-400">ID</th>
                    <th className="p-4 text-sm font-semibold text-slate-600 dark:text-slate-400">Customer</th>
                    <th className="p-4 text-sm font-semibold text-slate-600 dark:text-slate-400">Package</th>
                    <th className="p-4 text-sm font-semibold text-slate-600 dark:text-slate-400">Status</th>
                    <th className="p-4 text-sm font-semibold text-slate-600 dark:text-slate-400">Created</th>
                    <th className="p-4 text-sm font-semibold text-slate-600 dark:text-slate-400 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {recentOrders.map(order => (
                    <tr key={order.id} className="border-b border-slate-100 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                      <td className="p-4 font-mono text-xs dark:text-slate-400 text-slate-500">{order.id.slice(0, 8)}...</td>
                      <td className="p-4">
                        <div className="flex flex-col">
                          <span className="font-bold dark:text-white">{order.phoneNumber}</span>
                          <span className="text-xs text-slate-500">{order.network}</span>
                        </div>
                      </td>
                      <td className="p-4">
                        <div className="flex items-center gap-2 dark:text-slate-300">
                          <Package size={14} className="text-slate-400" />
                          <span>{order.package}</span>
                        </div>
                      </td>
                      <td className="p-4">
                        <span className={`px-2 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${
                          order.status === 'completed' ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' :
                          order.status === 'processing' ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400' :
                          order.status === 'cancelled' ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400' :
                          'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400'
                        }`}>
                          {order.status.replace('_', ' ')}
                        </span>
                      </td>
                      <td className="p-4 text-sm text-slate-500">
                        {new Date(order.createdAt).toLocaleTimeString()}
                      </td>
                      <td className="p-4 text-right">
                        <div className="flex justify-end gap-2">
                          {order.status !== 'completed' && order.status !== 'cancelled' && (
                            <button 
                              onClick={() => cancelOrder(order.id)}
                              className="text-slate-400 hover:text-red-600 dark:hover:text-red-400 transition-colors p-2 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/10"
                              title="Cancel Order"
                            >
                              <XCircle size={18} />
                            </button>
                          )}
                          <button 
                            className="text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
                            title="Delete Record"
                          >
                            <Trash2 size={18} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ) : (
        <>
          {/* Hero Section */}
          <header className="pt-32 pb-16 px-4 md:px-8 text-center bg-gradient-to-b from-blue-50 to-slate-50 dark:from-slate-950 dark:to-slate-900">
            <motion.h1 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-4xl md:text-6xl font-black text-slate-900 dark:text-white mb-6"
            >
              Fast, Reliable <span className="text-blue-600">Data Bundles</span>
            </motion.h1>
            <p className="max-w-2xl mx-auto text-slate-600 dark:text-slate-400 text-lg mb-10">
              Get MTN, Telecel, and AirtelTigo data bundles instantly. Save up to 60% compared to official prices.
            </p>

        <div className="flex flex-wrap justify-center gap-4">
          <button 
            onClick={() => setSelectedNetwork('MTN')}
            className={`px-8 py-3 rounded-2xl font-bold flex items-center gap-2 border-2 transition-all ${selectedNetwork === 'MTN' ? 'border-yellow-400 bg-yellow-400 text-slate-900 shadow-lg' : 'border-white bg-white text-slate-600 hover:border-yellow-400'}`}
          >
            MTN
          </button>
          <button 
             onClick={() => setSelectedNetwork('Telecel')}
            className={`px-8 py-3 rounded-2xl font-bold flex items-center gap-2 border-2 transition-all ${selectedNetwork === 'Telecel' ? 'border-red-600 bg-red-600 text-white shadow-lg' : 'border-white bg-white text-slate-600 hover:border-red-600'}`}
          >
            Telecel
          </button>
          <button 
             onClick={() => setSelectedNetwork('AirtelTigo')}
            className={`px-8 py-3 rounded-2xl font-bold flex items-center gap-2 border-2 transition-all ${selectedNetwork === 'AirtelTigo' ? 'border-blue-700 bg-blue-700 text-white shadow-lg' : 'border-white bg-white text-slate-600 hover:border-blue-700'}`}
          >
            AirtelTigo
          </button>
          <button 
             onClick={() => setSelectedNetwork(null)}
            className={`px-8 py-3 rounded-2xl font-bold flex items-center gap-2 border-2 transition-all ${selectedNetwork === null ? 'border-slate-800 bg-slate-800 text-white shadow-lg' : 'border-white bg-white text-slate-600'}`}
          >
            All Networks
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 md:px-8 py-12" id="buy-data">
        
        {/* Search and Filters */}
        <div className="flex flex-col md:flex-row gap-4 mb-12 items-center justify-between">
          <div className="relative w-full md:w-96">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input 
              type="text" 
              placeholder="Search bundles (e.g. 10GB, GHS 50)..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-12 pr-4 py-3 rounded-2xl border-none ring-1 ring-slate-200 dark:ring-slate-800 transition-all focus:ring-2 focus:ring-blue-500 outline-none bg-white dark:bg-slate-900 dark:text-white shadow-sm"
            />
          </div>
          <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
            {filteredBundles.length} Bundles Available
          </p>
        </div>

        {/* Bundle Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          <AnimatePresence mode='popLayout'>
            {filteredBundles.map(bundle => (
              <motion.div 
                layout
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                key={bundle.id}
                className={`bg-white dark:bg-slate-900 rounded-3xl p-6 border-b-8 border-slate-100 dark:border-slate-800 hover:border-blue-500 hover:shadow-xl transition-all group overflow-hidden relative ${
                  bundle.network === 'MTN' ? 'hover:border-yellow-400' :
                  bundle.network === 'Telecel' ? 'hover:border-red-600' :
                  'hover:border-blue-700'
                }`}
              >
                <div className="flex justify-between items-start mb-6">
                  <div className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${
                    bundle.network === 'MTN' ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400' :
                    bundle.network === 'Telecel' ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400' :
                    'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400'
                  }`}>
                    {bundle.network}
                  </div>
                  <Smartphone className="text-slate-200 dark:text-slate-800 group-hover:text-blue-200 transition-colors" />
                </div>
                
                <h3 className="text-3xl font-black text-slate-800 dark:text-white mb-1">{bundle.package}</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">{bundle.validity} validity</p>
                
                <div className="flex items-center justify-between mt-auto">
                  <div className="text-2xl font-black text-slate-900 dark:text-white">
                    <span className="text-xs align-top mt-1 mr-0.5">GHS</span>
                    {bundle.price.toFixed(2)}
                  </div>
                  <button 
                    onClick={() => handleBuy(bundle)}
                    className="bg-slate-900 dark:bg-slate-800 text-white w-12 h-12 rounded-2xl flex items-center justify-center hover:bg-blue-600 transition-all shadow-lg shadow-slate-200"
                  >
                    <ArrowRight size={20} />
                  </button>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        {/* Tracking / Recent Orders */}
        <section className="mt-24 pt-12 border-t border-slate-200 dark:border-slate-800">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-2xl font-bold text-slate-800 dark:text-white">Your Recent Orders</h2>
              <p className="text-sm text-slate-500 dark:text-slate-400">Order updates refresh every 15s</p>
            </div>
            <button className="flex items-center gap-2 text-blue-600 dark:text-blue-400 font-semibold hover:underline">
              <History size={18} />
              View All
            </button>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {recentOrders.length === 0 ? (
              <div className="col-span-full py-12 text-center bg-slate-100 dark:bg-slate-800/50 rounded-3xl border-2 border-dashed border-slate-300 dark:border-slate-700">
                <ShoppingBag className="mx-auto text-slate-400 dark:text-slate-600 mb-4" size={48} />
                <p className="text-slate-500 dark:text-slate-400 font-medium">No orders yet. Your purchases will appear here.</p>
              </div>
            ) : (
              recentOrders.map(order => (
                <motion.div 
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  key={order.id}
                  className="bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800 flex items-center gap-4 transition-colors"
                >
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                    order.status === 'completed' ? 'bg-green-100 text-green-600 dark:bg-green-900/30' :
                    order.status === 'processing' ? 'bg-blue-100 text-blue-600 dark:bg-blue-900/30' :
                    order.status === 'cancelled' ? 'bg-red-100 text-red-600 dark:bg-red-900/30' :
                    'bg-amber-100 text-amber-600 dark:bg-amber-900/30'
                  }`}>
                    {order.status === 'completed' ? <CheckCircle /> : order.status === 'cancelled' ? <XCircle /> : <Clock />}
                  </div>
                  <div className="flex-1">
                    <div className="flex justify-between">
                      <p className="font-bold text-slate-800 dark:text-white">{order.package} - {order.network}</p>
                      <span className="text-[10px] text-slate-400 font-mono tracking-tighter">#{order.id.slice(-6).toUpperCase()}</span>
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{order.phoneNumber}</p>
                    <div className="flex items-center justify-between mt-2">
                       <span className={`text-[10px] font-black uppercase tracking-widest ${
                         order.status === 'completed' ? 'text-green-600 dark:text-green-400' :
                         order.status === 'processing' ? 'text-blue-600 dark:text-blue-400' :
                         order.status === 'cancelled' ? 'text-red-600 dark:text-red-400' :
                         'text-amber-600 dark:text-amber-400'
                       }`}>
                         {order.status.replace('_', ' ')}
                       </span>
                       <span className="text-[10px] text-slate-400 dark:text-slate-500">{new Date(order.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                </motion.div>
              ))
            )}
          </div>
        </section>

        {/* Why Choose Us */}
        <section className="mt-24 bg-white dark:bg-slate-900 rounded-[3rem] p-12 md:p-20 shadow-xl overflow-hidden relative group border dark:border-slate-800" id="about">
           <div className="absolute top-0 right-0 w-96 h-96 bg-blue-50 dark:bg-blue-900/10 rounded-full blur-3xl -mr-48 -mt-48 transition-all group-hover:bg-blue-100 shadow-inner opacity-50 z-0"></div>
           <div className="relative z-10">
              <h2 className="text-3xl md:text-4xl font-black text-slate-900 dark:text-white mb-12 text-center">Why Choose Us?</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-12">
                 <div className="flex gap-4">
                    <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-2xl flex-shrink-0 flex items-center justify-center"><Database /></div>
                    <div>
                       <h4 className="font-bold text-slate-800 dark:text-white mb-1">Multi-Network Support</h4>
                       <p className="text-sm text-slate-500 dark:text-slate-400">We support MTN, Telecel, and AirtelTigo all in one place.</p>
                    </div>
                 </div>
                 <div className="flex gap-4">
                    <div className="w-12 h-12 bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400 rounded-2xl flex-shrink-0 flex items-center justify-center"><Rocket /></div>
                    <div>
                       <h4 className="font-bold text-slate-800 dark:text-white mb-1">Fast Delivery</h4>
                       <p className="text-sm text-slate-500 dark:text-slate-400">Bundles are processed within 5-10 minutes of payment confirmation.</p>
                    </div>
                 </div>
                 <div className="flex gap-4">
                    <div className="w-12 h-12 bg-amber-100 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400 rounded-2xl flex-shrink-0 flex items-center justify-center"><Smartphone size={24} /></div>
                    <div>
                       <h4 className="font-bold text-slate-800 dark:text-white mb-1">24/7 Service</h4>
                       <p className="text-sm text-slate-500 dark:text-slate-400">Our automated system works around the clock to serve you.</p>
                    </div>
                 </div>
                 <div className="flex gap-4">
                    <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400 rounded-2xl flex-shrink-0 flex items-center justify-center"><Lightbulb size={24} /></div>
                    <div>
                       <h4 className="font-bold text-slate-800 dark:text-white mb-1">Affordable Prices</h4>
                       <p className="text-sm text-slate-500 dark:text-slate-400">Significant savings compared to regular scratch cards.</p>
                    </div>
                 </div>
                 <div className="flex gap-4">
                    <div className="w-12 h-12 bg-pink-100 dark:bg-pink-900/30 text-pink-600 dark:text-pink-400 rounded-2xl flex-shrink-0 flex items-center justify-center"><CheckCircle size={24} /></div>
                    <div>
                       <h4 className="font-bold text-slate-800 dark:text-white mb-1">Reliable</h4>
                       <p className="text-sm text-slate-500 dark:text-slate-400">Thousands of successful transactions and happy customers.</p>
                    </div>
                 </div>
                 <div className="flex gap-4">
                    <div className="w-12 h-12 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 rounded-2xl flex-shrink-0 flex items-center justify-center"><Lock size={24} /></div>
                    <div>
                       <h4 className="font-bold text-slate-800 dark:text-white mb-1">Secure Payments</h4>
                       <p className="text-sm text-slate-500 dark:text-slate-400">Integrated with Paystack for industry-standard security.</p>
                    </div>
                 </div>
              </div>
           </div>
        </section>

        <div className="mt-24 p-8 bg-amber-50 dark:bg-amber-900/10 rounded-3xl border border-amber-100 dark:border-amber-900/30">
          <p className="text-amber-800 dark:text-amber-400 text-sm font-medium leading-relaxed">
            <strong>Important Notice:</strong> We do not refund for bundles sent to wrong numbers. Please double-check your recipient number carefully before proceeding to payment. Delivery timing may vary depending on network provider conditions.
          </p>
        </div>
      </main>

      <Footer />
        </>
      )}

      {/* Checkout Modal */}
      <AnimatePresence>
        {isCheckoutOpen && selectedBundle && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center px-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
              onClick={() => setIsCheckoutOpen(false)}
            />
            <motion.div 
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="bg-white w-full max-w-md rounded-[2.5rem] p-8 shadow-2xl relative z-10"
            >
              <h2 className="text-2xl font-black text-slate-900 mb-2">Enter Number</h2>
              <p className="text-slate-500 text-sm mb-8">Recipient must be an {selectedBundle.network} user.</p>

              <div className="bg-slate-50 p-6 rounded-3xl mb-8 border border-slate-100">
                <div className="flex justify-between items-center mb-2">
                   <span className="text-slate-500 text-xs font-bold uppercase tracking-widest">{selectedBundle.network}</span>
                   <span className="text-slate-900 font-black">{selectedBundle.package}</span>
                </div>
                <p className="text-slate-400 text-[10px]">{selectedBundle.validity} Validity</p>
                <div className="mt-4 pt-4 border-t border-slate-200 flex justify-between items-center">
                  <span className="text-slate-500 font-medium">Price</span>
                  <span className="text-xl font-black text-slate-900">GHS {selectedBundle.price.toFixed(2)}</span>
                </div>
              </div>

              <div className="space-y-2 mb-8">
                <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Recipient Phone Number</label>
                <div className="relative">
                  <Phone className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                  <input 
                    type="tel" 
                    placeholder="024 XXX XXXX"
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value.replace(/\D/g, '').slice(0, 10))}
                    className={`w-full pl-12 pr-4 py-4 rounded-2xl bg-slate-100 border-none ring-2 ${phoneError ? 'ring-red-500' : 'ring-transparent focus:ring-blue-500'} transition-all outline-none text-lg font-bold`}
                  />
                </div>
                {phoneError && <p className="text-red-500 text-[10px] font-bold ml-1">{phoneError}</p>}
                <p className="text-[10px] text-slate-400 ml-1">Must start with: {NETWORK_PREFIXES[selectedBundle.network].join(', ')}</p>
              </div>

              <button 
                onClick={handleNextToSummary}
                className="w-full bg-slate-900 text-white py-5 rounded-[1.5rem] font-black text-lg hover:bg-blue-600 transition-all shadow-xl shadow-slate-200"
              >
                Continue to Summary
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Summary Modal */}
      <AnimatePresence>
        {isSummaryOpen && selectedBundle && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center px-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
              onClick={() => !isPaymentProcessing && setIsSummaryOpen(false)}
            />
            <motion.div 
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="bg-white w-full max-w-md rounded-[2.5rem] p-8 shadow-2xl relative z-10"
            >
              <h2 className="text-2xl font-black text-slate-900 mb-8 flex items-center gap-2">
                <CheckCircle className="text-blue-600" />
                Order Summary
              </h2>

              <div className="space-y-4 mb-8">
                <div className="flex justify-between py-2 border-b border-slate-100">
                  <span className="text-slate-500 font-medium">Network</span>
                  <span className="font-bold">{selectedBundle.network}</span>
                </div>
                <div className="flex justify-between py-2 border-b border-slate-100">
                  <span className="text-slate-500 font-medium">Bundle</span>
                  <span className="font-bold">{selectedBundle.package}</span>
                </div>
                <div className="flex justify-between py-2 border-b border-slate-100">
                  <span className="text-slate-500 font-medium">Phone</span>
                  <span className="font-bold">{phoneNumber}</span>
                </div>
                <div className="flex justify-between py-2 border-b border-slate-100">
                  <span className="text-slate-500 font-medium">Price</span>
                  <span className="font-bold">GHS {selectedBundle.price.toFixed(2)}</span>
                </div>
                <div className="flex justify-between py-2 border-b border-slate-100">
                  <span className="text-slate-500 font-medium">Service Fee</span>
                  <span className="font-bold">GHS 0.50</span>
                </div>
                <div className="flex justify-between py-4 mt-2">
                  <span className="text-lg font-black text-slate-900">Total</span>
                  <span className="text-2xl font-black text-blue-600">GHS {(selectedBundle.price + 0.5).toFixed(2)}</span>
                </div>
              </div>

              {isPaymentProcessing ? (
                <div className="text-center py-4">
                  <RefreshCcw className="mx-auto text-blue-600 animate-spin mb-4" size={32} />
                  <p className="font-bold text-slate-800">Directing to Paystack...</p>
                  <p className="text-xs text-slate-500 mt-2">Please do not close this window</p>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-4">
                  <button 
                    onClick={() => { setIsSummaryOpen(false); setIsCheckoutOpen(true); }}
                    className="py-4 rounded-2xl border-2 border-slate-200 font-bold text-slate-600 hover:bg-slate-50 transition-all"
                  >
                    Edit Order
                  </button>
                  <button 
                    onClick={handleProceedToPayment}
                    className="bg-slate-900 text-white py-4 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-blue-600 transition-all shadow-xl shadow-slate-200"
                  >
                    Pay Now <CreditCard size={18} />
                  </button>
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Success Notification (Floating) */}
      <AnimatePresence>
        {!isPaymentProcessing && !isSummaryOpen && orderId && recentOrders.some(o => o.id === orderId && o.status === 'payment_completed') && (
           <motion.div 
            initial={{ y: 100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 100, opacity: 0 }}
            className="fixed bottom-8 left-1/2 -translate-x-1/2 z-[100] bg-green-500 text-white px-8 py-4 rounded-2xl shadow-2xl flex items-center gap-4"
           >
             <CheckCircle size={24} />
             <div>
               <p className="font-bold">Payment Successful!</p>
               <p className="text-xs opacity-90">Your bundle is being processed. Ref: #{orderId.slice(-6).toUpperCase()}</p>
             </div>
             <button onClick={() => setOrderId(null)} className="ml-4 opacity-70 hover:opacity-100"><X size={18} /></button>
           </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
