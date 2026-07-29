import { useState, useEffect } from 'react';
import { 
  BrowserRouter as Router, 
  Routes, 
  Route, 
  Navigate, 
  Link, 
  useNavigate 
} from 'react-router-dom';
import { 
  onAuthStateChanged, 
  signInWithPopup, 
  GoogleAuthProvider, 
  signOut,
  User
} from 'firebase/auth';
import { 
  doc, 
  getDoc, 
  setDoc, 
  collection, 
  query, 
  where, 
  onSnapshot,
  addDoc,
  updateDoc,
  serverTimestamp,
  getDocFromServer
} from 'firebase/firestore';
import { auth, db } from './firebase';
import { UserProfile, Booking } from './types';
import { cn } from './utils';
import { 
  Wrench, 
  Car, 
  Bike, 
  MapPin, 
  Calendar, 
  Clock, 
  User as UserIcon, 
  LogOut, 
  LayoutDashboard, 
  Star,
  CheckCircle,
  AlertCircle,
  Menu,
  X,
  ChevronRight,
  Phone,
  Mail,
  ShieldCheck
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { format } from 'date-fns';

// --- Components ---

const Navbar = ({ userProfile, onSignOut }: { userProfile: UserProfile | null, onSignOut: () => void }) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <nav className="bg-white border-b border-black/5 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <Link to="/" className="flex items-center gap-2">
              <div className="bg-emerald-600 p-2 rounded-lg">
                <Wrench className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-bold tracking-tight text-slate-900">AutoFix</span>
            </Link>
          </div>

          {/* Desktop Menu */}
          <div className="hidden md:flex items-center gap-8">
            <Link to="/" className="text-sm font-medium text-slate-600 hover:text-emerald-600 transition-colors">Home</Link>
            {userProfile ? (
              <>
                <Link to="/dashboard" className="text-sm font-medium text-slate-600 hover:text-emerald-600 transition-colors">Dashboard</Link>
                <div className="flex items-center gap-4 pl-4 border-l border-slate-200">
                  <div className="flex items-center gap-2">
                    <img 
                      src={userProfile.photoURL || `https://ui-avatars.com/api/?name=${userProfile.displayName}`} 
                      className="w-8 h-8 rounded-full border border-slate-200" 
                      alt=""
                      referrerPolicy="no-referrer"
                      onError={(e) => {
                        e.currentTarget.src = `https://ui-avatars.com/api/?name=${userProfile.displayName}`;
                      }}
                    />
                    <span className="text-sm font-medium text-slate-900">{userProfile.displayName}</span>
                  </div>
                  <button onClick={onSignOut} className="p-2 text-slate-400 hover:text-red-600 transition-colors">
                    <LogOut className="w-5 h-5" />
                  </button>
                </div>
              </>
            ) : (
              <Link to="/login" className="bg-emerald-600 text-white px-5 py-2 rounded-lg text-sm font-medium hover:bg-emerald-700 transition-colors shadow-sm">
                Sign In
              </Link>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="md:hidden flex items-center">
            <button onClick={() => setIsOpen(!isOpen)} className="p-2 text-slate-600">
              {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isOpen && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden bg-white border-t border-slate-100 overflow-hidden"
          >
            <div className="px-4 pt-2 pb-6 space-y-1">
              <Link to="/" onClick={() => setIsOpen(false)} className="block px-3 py-4 text-base font-medium text-slate-600 border-b border-slate-50">Home</Link>
              {userProfile ? (
                <>
                  <Link to="/dashboard" onClick={() => setIsOpen(false)} className="block px-3 py-4 text-base font-medium text-slate-600 border-b border-slate-50">Dashboard</Link>
                  <div className="pt-4 flex items-center justify-between px-3">
                    <div className="flex items-center gap-3">
                      <img 
                        src={userProfile.photoURL || `https://ui-avatars.com/api/?name=${userProfile.displayName}`} 
                        className="w-10 h-10 rounded-full" 
                        alt=""
                        referrerPolicy="no-referrer"
                        onError={(e) => {
                          e.currentTarget.src = `https://ui-avatars.com/api/?name=${userProfile.displayName}`;
                        }}
                      />
                      <div>
                        <p className="text-sm font-bold text-slate-900">{userProfile.displayName}</p>
                        <p className="text-xs text-slate-500 capitalize">{userProfile.role}</p>
                      </div>
                    </div>
                    <button onClick={() => { onSignOut(); setIsOpen(false); }} className="p-2 text-red-600">
                      <LogOut className="w-6 h-6" />
                    </button>
                  </div>
                </>
              ) : (
                <Link to="/login" onClick={() => setIsOpen(false)} className="block w-full text-center mt-4 bg-emerald-600 text-white px-5 py-3 rounded-xl font-medium">
                  Sign In
                </Link>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

// --- Pages ---

const Home = () => {
  return (
    <div className="flex flex-col">
      {/* Hero Section */}
      <section className="relative py-20 lg:py-32 overflow-hidden bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="lg:grid lg:grid-cols-2 lg:gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6 }}
            >
              <span className="inline-block px-4 py-1.5 mb-6 text-xs font-bold tracking-widest text-emerald-700 uppercase bg-emerald-100 rounded-full">
                Onsite Repair Platform
              </span>
              <h1 className="text-5xl lg:text-7xl font-bold tracking-tight text-slate-900 mb-6 leading-tight">
                Expert Mechanics, <br />
                <span className="text-emerald-600">At Your Doorstep.</span>
              </h1>
              <p className="text-lg text-slate-600 mb-10 max-w-lg leading-relaxed">
                Book professional car and bike repair services instantly. We bring the garage to you, wherever you are.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <Link to="/booking" className="inline-flex items-center justify-center px-8 py-4 bg-emerald-600 text-white rounded-2xl font-bold text-lg hover:bg-emerald-700 transition-all shadow-lg shadow-emerald-200 group">
                  Book a Service
                  <ChevronRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </Link>
                <Link to="/login?role=mechanic" className="inline-flex items-center justify-center px-8 py-4 bg-white text-slate-900 border border-slate-200 rounded-2xl font-bold text-lg hover:bg-slate-50 transition-all">
                  Join as Mechanic
                </Link>
              </div>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8 }}
              className="mt-16 lg:mt-0 relative"
            >
              <div className="aspect-square rounded-3xl overflow-hidden shadow-2xl">
                <img 
                  src="https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?auto=format&fit=crop&q=80&w=1000" 
                  alt="Mechanic working" 
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
              </div>
              {/* Floating Stats */}
              <div className="absolute -bottom-6 -left-6 bg-white p-6 rounded-2xl shadow-xl border border-slate-100 hidden sm:block">
                <div className="flex items-center gap-4">
                  <div className="bg-emerald-100 p-3 rounded-xl">
                    <Star className="w-6 h-6 text-emerald-600 fill-emerald-600" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-slate-900">4.9/5</p>
                    <p className="text-xs text-slate-500 font-medium uppercase tracking-wider">Average Rating</p>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Services Grid */}
      <section className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl lg:text-4xl font-bold text-slate-900 mb-4">Popular Services</h2>
            <p className="text-slate-500 max-w-2xl mx-auto">We offer a wide range of onsite repair and maintenance services for all vehicle types.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              { title: 'Oil Change', icon: Clock, desc: 'Quick engine oil and filter replacement at your location.' },
              { title: 'Brake Repair', icon: ShieldCheck, desc: 'Complete brake inspection and pad replacement services.' },
              { title: 'Battery Jump', icon: AlertCircle, desc: 'Dead battery? We will jumpstart or replace it in minutes.' },
              { title: 'Puncture Fix', icon: MapPin, desc: 'On-the-spot tire repair and air pressure check.' }
            ].map((service, i) => (
              <motion.div 
                key={i}
                whileHover={{ y: -8 }}
                className="p-8 rounded-3xl border border-slate-100 hover:border-emerald-100 hover:bg-emerald-50/30 transition-all"
              >
                <div className="bg-white w-12 h-12 rounded-2xl shadow-sm flex items-center justify-center mb-6 border border-slate-100">
                  <service.icon className="w-6 h-6 text-emerald-600" />
                </div>
                <h3 className="text-xl font-bold text-slate-900 mb-3">{service.title}</h3>
                <p className="text-slate-500 text-sm leading-relaxed">{service.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

const Login = ({ setUserProfile }: { setUserProfile: (p: UserProfile) => void }) => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [selectedRole, setSelectedRole] = useState<'customer' | 'mechanic'>('customer');

  const handleGoogleSignIn = async () => {
    setLoading(true);
    setError('');
    try {
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);
      const user = result.user;

      const userDocRef = doc(db, 'users', user.uid);
      const userDoc = await getDoc(userDocRef);

      if (userDoc.exists()) {
        // Existing user — update role to whichever they selected this time
        const updatedProfile: UserProfile = {
          ...(userDoc.data() as UserProfile),
          role: selectedRole,
        };
        await setDoc(userDocRef, updatedProfile, { merge: true });
        setUserProfile(updatedProfile);
        navigate('/dashboard');
      } else {
        // New user
        const newUser: UserProfile = {
          uid: user.uid,
          email: user.email!,
          displayName: user.displayName || 'User',
          role: selectedRole,
          photoURL: user.photoURL || '',
          createdAt: new Date().toISOString(),
        };
        await setDoc(userDocRef, newUser);
        setUserProfile(newUser);
        navigate('/dashboard');
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-64px)] flex items-center justify-center bg-slate-50 p-4">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white p-8 lg:p-12 rounded-3xl shadow-xl shadow-slate-200/50 w-full max-w-md border border-slate-100"
      >
        <div className="text-center mb-10">
          <div className="bg-emerald-100 w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-6">
            <Wrench className="w-8 h-8 text-emerald-600" />
          </div>
          <h2 className="text-3xl font-bold text-slate-900 mb-2">Welcome Back</h2>
          <p className="text-slate-500">Sign in to manage your bookings</p>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-50 text-red-600 rounded-xl text-sm flex items-center gap-3 border border-red-100">
            <AlertCircle className="w-5 h-5 flex-shrink-0" />
            {error}
          </div>
        )}

        {/* Role Selector */}
        <div className="mb-8">
          <label className="text-sm font-bold text-slate-700 uppercase tracking-wider mb-3 block">
            Continue as
          </label>
          <div className="grid grid-cols-2 gap-4">
            <button
              type="button"
              onClick={() => setSelectedRole('customer')}
              className={cn(
                "p-5 rounded-2xl border-2 transition-all flex flex-col items-center gap-2",
                selectedRole === 'customer' ? "border-emerald-600 bg-emerald-50" : "border-slate-100 hover:border-slate-200"
              )}
            >
              <UserIcon className={cn("w-7 h-7", selectedRole === 'customer' ? "text-emerald-600" : "text-slate-400")} />
              <span className={cn("font-bold text-sm", selectedRole === 'customer' ? "text-emerald-700" : "text-slate-600")}>
                Customer
              </span>
            </button>
            <button
              type="button"
              onClick={() => setSelectedRole('mechanic')}
              className={cn(
                "p-5 rounded-2xl border-2 transition-all flex flex-col items-center gap-2",
                selectedRole === 'mechanic' ? "border-emerald-600 bg-emerald-50" : "border-slate-100 hover:border-slate-200"
              )}
            >
              <Wrench className={cn("w-7 h-7", selectedRole === 'mechanic' ? "text-emerald-600" : "text-slate-400")} />
              <span className={cn("font-bold text-sm", selectedRole === 'mechanic' ? "text-emerald-700" : "text-slate-600")}>
                Mechanic
              </span>
            </button>
          </div>
        </div>

        <button
          onClick={handleGoogleSignIn}
          disabled={loading}
          className="w-full flex items-center justify-center gap-3 bg-white border border-slate-200 text-slate-700 font-bold py-4 px-6 rounded-2xl hover:bg-slate-50 transition-all disabled:opacity-50"
        >
          <img src="https://www.google.com/favicon.ico" className="w-5 h-5" alt="" referrerPolicy="no-referrer" />
          {loading ? 'Signing in...' : `Continue with Google as ${selectedRole === 'customer' ? 'Customer' : 'Mechanic'}`}
        </button>

        <div className="mt-8 pt-8 border-t border-slate-100 text-center">
          <p className="text-sm text-slate-500">
            By signing in, you agree to our <br />
            <span className="text-emerald-600 font-medium cursor-pointer">Terms of Service</span> and <span className="text-emerald-600 font-medium cursor-pointer">Privacy Policy</span>
          </p>
        </div>
      </motion.div>
    </div>
  );
};

const BookingPage = ({ userProfile }: { userProfile: UserProfile | null }) => {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    vehicleType: 'car' as 'car' | 'bike',
    serviceType: '',
    address: '',
    date: format(new Date(), 'yyyy-MM-dd'),
    time: '10:00',
    paymentMethod: 'cash' as 'online' | 'cash'
  });

  const services = {
    car: ['Oil Change', 'Brake Repair', 'Battery Service', 'General Inspection', 'Engine Diagnostics'],
    bike: ['Chain Service', 'Oil Change', 'Brake Adjustment', 'Tire Repair', 'Full Service']
  };

  const handleSubmit = async () => {
    if (!userProfile) {
      navigate('/login');
      return;
    }

    setLoading(true);
    try {
      const bookingData = {
        customerId: userProfile.uid,
        vehicleType: formData.vehicleType,
        serviceType: formData.serviceType,
        location: {
          address: formData.address,
          lat: 0, // In a real app, use Geocoding API
          lng: 0
        },
        scheduledAt: new Date(`${formData.date}T${formData.time}`).toISOString(),
        status: 'pending',
        paymentStatus: 'pending',
        paymentMethod: formData.paymentMethod,
        createdAt: new Date().toISOString()
      };

      await addDoc(collection(db, 'bookings'), bookingData);
      navigate('/dashboard');
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-64px)] bg-slate-50 py-12 px-4">
      <div className="max-w-3xl mx-auto">
        <div className="mb-12 text-center">
          <h1 className="text-4xl font-bold text-slate-900 mb-4">Book a Repair</h1>
          <div className="flex items-center justify-center gap-4">
            {[1, 2, 3].map((s) => (
              <div key={s} className="flex items-center gap-2">
                <div className={cn(
                  "w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-all",
                  step >= s ? "bg-emerald-600 text-white" : "bg-slate-200 text-slate-500"
                )}>
                  {s}
                </div>
                {s < 3 && <div className={cn("w-12 h-0.5", step > s ? "bg-emerald-600" : "bg-slate-200")} />}
              </div>
            ))}
          </div>
        </div>

        <motion.div 
          key={step}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="bg-white p-8 lg:p-12 rounded-3xl shadow-xl border border-slate-100"
        >
          {step === 1 && (
            <div className="space-y-8">
              <h2 className="text-2xl font-bold text-slate-900">Select Vehicle & Service</h2>
              <div className="grid grid-cols-2 gap-4">
                <button
                  onClick={() => setFormData({ ...formData, vehicleType: 'car' })}
                  className={cn(
                    "p-6 rounded-2xl border-2 transition-all flex flex-col items-center gap-3",
                    formData.vehicleType === 'car' ? "border-emerald-600 bg-emerald-50" : "border-slate-100 hover:border-slate-200"
                  )}
                >
                  <Car className={cn("w-10 h-10", formData.vehicleType === 'car' ? "text-emerald-600" : "text-slate-400")} />
                  <span className="font-bold text-slate-900">Car</span>
                </button>
                <button
                  onClick={() => setFormData({ ...formData, vehicleType: 'bike' })}
                  className={cn(
                    "p-6 rounded-2xl border-2 transition-all flex flex-col items-center gap-3",
                    formData.vehicleType === 'bike' ? "border-emerald-600 bg-emerald-50" : "border-slate-100 hover:border-slate-200"
                  )}
                >
                  <Bike className={cn("w-10 h-10", formData.vehicleType === 'bike' ? "text-emerald-600" : "text-slate-400")} />
                  <span className="font-bold text-slate-900">Bike</span>
                </button>
              </div>

              <div className="space-y-3">
                <label className="text-sm font-bold text-slate-700 uppercase tracking-wider">Service Type</label>
                <select 
                  value={formData.serviceType}
                  onChange={(e) => setFormData({ ...formData, serviceType: e.target.value })}
                  className="w-full p-4 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-500 outline-none appearance-none bg-slate-50"
                >
                  <option value="">Choose a service...</option>
                  {services[formData.vehicleType].map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>

              <button
                disabled={!formData.serviceType}
                onClick={() => setStep(2)}
                className="w-full py-4 bg-emerald-600 text-white rounded-2xl font-bold hover:bg-emerald-700 transition-all disabled:opacity-50"
              >
                Next Step
              </button>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-8">
              <h2 className="text-2xl font-bold text-slate-900">Location & Schedule</h2>
              <div className="space-y-4">
                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-700 uppercase tracking-wider">Service Location</label>
                  <div className="relative">
                    <MapPin className="absolute left-4 top-4 w-5 h-5 text-slate-400" />
                    <input
                      type="text"
                      placeholder="Enter your full address"
                      value={formData.address}
                      onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                      className="w-full p-4 pl-12 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-500 outline-none bg-slate-50"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-slate-700 uppercase tracking-wider">Date</label>
                    <input
                      type="date"
                      value={formData.date}
                      onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                      className="w-full p-4 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-500 outline-none bg-slate-50"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-slate-700 uppercase tracking-wider">Time</label>
                    <input
                      type="time"
                      value={formData.time}
                      onChange={(e) => setFormData({ ...formData, time: e.target.value })}
                      className="w-full p-4 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-500 outline-none bg-slate-50"
                    />
                  </div>
                </div>
              </div>

              <div className="flex gap-4">
                <button onClick={() => setStep(1)} className="flex-1 py-4 bg-slate-100 text-slate-700 rounded-2xl font-bold hover:bg-slate-200 transition-all">Back</button>
                <button
                  disabled={!formData.address}
                  onClick={() => setStep(3)}
                  className="flex-[2] py-4 bg-emerald-600 text-white rounded-2xl font-bold hover:bg-emerald-700 transition-all"
                >
                  Final Review
                </button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-8">
              <h2 className="text-2xl font-bold text-slate-900">Review & Confirm</h2>
              <div className="bg-slate-50 p-6 rounded-2xl space-y-4 border border-slate-100">
                <div className="flex justify-between items-center pb-4 border-b border-slate-200">
                  <span className="text-slate-500 font-medium">Vehicle</span>
                  <span className="font-bold text-slate-900 capitalize">{formData.vehicleType}</span>
                </div>
                <div className="flex justify-between items-center pb-4 border-b border-slate-200">
                  <span className="text-slate-500 font-medium">Service</span>
                  <span className="font-bold text-slate-900">{formData.serviceType}</span>
                </div>
                <div className="flex justify-between items-start pb-4 border-b border-slate-200">
                  <span className="text-slate-500 font-medium">Location</span>
                  <span className="font-bold text-slate-900 text-right max-w-[200px]">{formData.address}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-500 font-medium">Schedule</span>
                  <span className="font-bold text-slate-900">{format(new Date(formData.date), 'MMM dd, yyyy')} at {formData.time}</span>
                </div>
              </div>

  <div className="space-y-4">
                <label className="text-sm font-bold text-slate-700 uppercase tracking-wider">Payment Method</label>
                <div className="grid grid-cols-2 gap-4">
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, paymentMethod: 'cash' })}
                    className={cn(
                      "p-4 rounded-xl border-2 transition-all font-bold",
                      formData.paymentMethod === 'cash' ? "border-emerald-600 bg-emerald-50 text-emerald-700" : "border-slate-100 text-slate-500"
                    )}
                  >
                    Cash on Service
                  </button>
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, paymentMethod: 'online' })}
                    className={cn(
                      "p-4 rounded-xl border-2 transition-all font-bold",
                      formData.paymentMethod === 'online' ? "border-emerald-600 bg-emerald-50 text-emerald-700" : "border-slate-100 text-slate-500"
                    )}
                  >
                    Online Payment
                  </button>
                </div>
              </div>

              <div className="flex gap-4">
                <button onClick={() => setStep(2)} className="flex-1 py-4 bg-slate-100 text-slate-700 rounded-2xl font-bold hover:bg-slate-200 transition-all">Back</button>
                <button
                  disabled={loading}
                  onClick={handleSubmit}
                  className="flex-[2] py-4 bg-emerald-600 text-white rounded-2xl font-bold hover:bg-emerald-700 transition-all shadow-lg shadow-emerald-200"
                >
                  {loading ? 'Processing...' : 'Confirm Booking'}
                </button>
              </div>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
};

const Dashboard = ({ userProfile }: { userProfile: UserProfile }) => {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (userProfile.role === 'customer') {
      // Customer: sirf apni khud ki bookings
      const q = query(collection(db, 'bookings'), where('customerId', '==', userProfile.uid));
      const unsubscribe = onSnapshot(q, (snapshot) => {
        const b = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Booking));
        setBookings(b.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()));
        setLoading(false);
      });
      return () => unsubscribe();
    } else {
      // Mechanic: pending (unassigned) bookings + apni khud ki assigned bookings
      const pendingQuery = query(collection(db, 'bookings'), where('status', '==', 'pending'));
      const myQuery = query(collection(db, 'bookings'), where('mechanicId', '==', userProfile.uid));

      let pendingBookings: Booking[] = [];
      let myBookings: Booking[] = [];

      const mergeAndSet = () => {
        const merged = [...pendingBookings, ...myBookings];
        // Duplicate IDs hata dein (agar koi booking dono me hai to)
        const unique = Array.from(new Map(merged.map(b => [b.id, b])).values());
        setBookings(unique.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()));
        setLoading(false);
      };

      const unsubPending = onSnapshot(pendingQuery, (snapshot) => {
        pendingBookings = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Booking));
        mergeAndSet();
      });

      const unsubMine = onSnapshot(myQuery, (snapshot) => {
        myBookings = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Booking));
        mergeAndSet();
      });

      return () => {
        unsubPending();
        unsubMine();
      };
    }
  }, [userProfile]);

  const updateStatus = async (bookingId: string, status: string) => {
    try {
      await updateDoc(doc(db, 'bookings', bookingId), { status });
    } catch (err) {
      console.error(err);
    }
  };

  const acceptBooking = async (bookingId: string) => {
    try {
      await updateDoc(doc(db, 'bookings', bookingId), { 
        status: 'accepted',
        mechanicId: userProfile.uid
      });
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 py-12 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-12">
          <div>
            <h1 className="text-4xl font-bold text-slate-900 mb-2">Welcome, {userProfile.displayName}</h1>
            <p className="text-slate-500">Manage your {userProfile.role === 'customer' ? 'service requests' : 'assigned tasks'}</p>
          </div>
          {userProfile.role === 'customer' && (
            <Link to="/booking" className="bg-emerald-600 text-white px-8 py-4 rounded-2xl font-bold hover:bg-emerald-700 transition-all shadow-lg shadow-emerald-200">
              New Booking
            </Link>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Stats */}
          <div className="lg:col-span-1 space-y-6">
            <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm">
              <h3 className="text-lg font-bold text-slate-900 mb-6">Overview</h3>
              <div className="space-y-4">
                <div className="flex justify-between items-center p-4 bg-slate-50 rounded-2xl">
                  <span className="text-slate-500 font-medium">Total Bookings</span>
                  <span className="text-2xl font-bold text-slate-900">{bookings.length}</span>
                </div>
                <div className="flex justify-between items-center p-4 bg-emerald-50 rounded-2xl">
                  <span className="text-emerald-700 font-medium">Completed</span>
                  <span className="text-2xl font-bold text-emerald-700">{bookings.filter(b => b.status === 'completed').length}</span>
                </div>
                <div className="flex justify-between items-center p-4 bg-amber-50 rounded-2xl">
                  <span className="text-amber-700 font-medium">Active</span>
                  <span className="text-2xl font-bold text-amber-700">{bookings.filter(b => ['pending', 'accepted', 'in-progress'].includes(b.status)).length}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Bookings List */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
              <div className="p-8 border-b border-slate-100 flex justify-between items-center">
                <h3 className="text-lg font-bold text-slate-900">Recent Activity</h3>
                <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Live Updates</span>
              </div>
              
              <div className="divide-y divide-slate-50">
                {loading ? (
                  <div className="p-12 text-center text-slate-400">Loading bookings...</div>
                ) : bookings.length === 0 ? (
                  <div className="p-12 text-center text-slate-400">No bookings found.</div>
                ) : (
                  bookings.map((booking) => (
                    <div key={booking.id} className="p-8 hover:bg-slate-50/50 transition-colors">
                      <div className="flex flex-col md:flex-row justify-between gap-6">
                        <div className="flex gap-6">
                          <div className="bg-slate-100 w-16 h-16 rounded-2xl flex items-center justify-center flex-shrink-0">
                            {booking.vehicleType === 'car' ? <Car className="w-8 h-8 text-slate-600" /> : <Bike className="w-8 h-8 text-slate-600" />}
                          </div>
                          <div>
                            <div className="flex items-center gap-3 mb-1">
                              <h4 className="text-lg font-bold text-slate-900">{booking.serviceType}</h4>
                              <span className={cn(
                                "px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider",
                                booking.status === 'completed' ? "bg-emerald-100 text-emerald-700" :
                                booking.status === 'pending' ? "bg-amber-100 text-amber-700" :
                                booking.status === 'cancelled' ? "bg-red-100 text-red-700" : "bg-blue-100 text-blue-700"
                              )}>
                                {booking.status}
                              </span>
                            </div>
                            <div className="flex flex-wrap gap-4 text-sm text-slate-500">
                              <span className="flex items-center gap-1.5"><Calendar className="w-4 h-4" /> {format(new Date(booking.scheduledAt), 'MMM dd, yyyy')}</span>
                              <span className="flex items-center gap-1.5"><Clock className="w-4 h-4" /> {format(new Date(booking.scheduledAt), 'HH:mm')}</span>
                              <span className="flex items-center gap-1.5"><MapPin className="w-4 h-4" /> {booking.location.address}</span>
                            </div>
                          </div>
                        </div>
                        
                        <div className="flex items-center gap-3">
                          {userProfile.role === 'mechanic' && booking.status === 'pending' && (
                            <button 
                              onClick={() => acceptBooking(booking.id)}
                              className="px-6 py-3 bg-emerald-600 text-white rounded-xl font-bold text-sm hover:bg-emerald-700 transition-all"
                            >
                              Accept Task
                            </button>
                          )}
                          {userProfile.role === 'mechanic' && booking.status === 'accepted' && (
                            <button 
                              onClick={() => updateStatus(booking.id, 'in-progress')}
                              className="px-6 py-3 bg-blue-600 text-white rounded-xl font-bold text-sm hover:bg-blue-700 transition-all"
                            >
                              Start Service
                            </button>
                          )}
                          {userProfile.role === 'mechanic' && booking.status === 'in-progress' && (
                            <button 
                              onClick={() => updateStatus(booking.id, 'completed')}
                              className="px-6 py-3 bg-emerald-600 text-white rounded-xl font-bold text-sm hover:bg-emerald-700 transition-all"
                            >
                              Mark Completed
                            </button>
                          )}
                          {userProfile.role === 'customer' && booking.status === 'pending' && (
                            <button 
                              onClick={() => updateStatus(booking.id, 'cancelled')}
                              className="px-6 py-3 border border-red-200 text-red-600 rounded-xl font-bold text-sm hover:bg-red-50 transition-all"
                            >
                              Cancel
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// --- Main App ---

export default function App() {
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        try {
          const userDoc = await getDoc(doc(db, 'users', user.uid));
          if (userDoc.exists()) {
            setUserProfile(userDoc.data() as UserProfile);
          }
        } catch (err) {
          console.error("Error fetching user profile:", err);
        }
      } else {
        setUserProfile(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const handleSignOut = async () => {
    await signOut(auth);
    setUserProfile(null);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin" />
          <p className="text-slate-500 font-medium">Loading AutoFix...</p>
        </div>
      </div>
    );
  }

  return (
    <Router>
      <div className="min-h-screen bg-white font-sans text-slate-900">
        <Navbar userProfile={userProfile} onSignOut={handleSignOut} />
        
        <main>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route 
              path="/login" 
              element={userProfile ? <Navigate to="/dashboard" /> : <Login setUserProfile={setUserProfile} />} 
            />
            <Route 
              path="/booking" 
              element={userProfile ? <BookingPage userProfile={userProfile} /> : <Navigate to="/login" />} 
            />
            <Route 
              path="/dashboard" 
              element={userProfile ? <Dashboard userProfile={userProfile} /> : <Navigate to="/login" />} 
            />
            <Route path="*" element={<Navigate to="/" />} />
          </Routes>
        </main>

        <footer className="bg-slate-900 text-white py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-12">
              <div className="col-span-1 md:col-span-2">
                <div className="flex items-center gap-2 mb-6">
                  <div className="bg-emerald-600 p-2 rounded-lg">
                    <Wrench className="w-5 h-5 text-white" />
                  </div>
                  <span className="text-2xl font-bold tracking-tight">AutoFix</span>
                </div>
                <p className="text-slate-400 max-w-sm leading-relaxed mb-8">
                  Providing professional onsite vehicle repair services. We bring expert mechanics to your location for a hassle-free experience.
                </p>
                <div className="flex gap-4">
                  <div className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center hover:bg-emerald-600 transition-colors cursor-pointer">
                    <Phone className="w-5 h-5" />
                  </div>
                  <div className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center hover:bg-emerald-600 transition-colors cursor-pointer">
                    <Mail className="w-5 h-5" />
                  </div>
                </div>
              </div>
              <div>
                <h4 className="font-bold mb-6 text-lg">Services</h4>
                <ul className="space-y-4 text-slate-400">
                  <li className="hover:text-emerald-500 cursor-pointer transition-colors">Car Repair</li>
                  <li className="hover:text-emerald-500 cursor-pointer transition-colors">Bike Repair</li>
                  <li className="hover:text-emerald-500 cursor-pointer transition-colors">Oil Change</li>
                  <li className="hover:text-emerald-500 cursor-pointer transition-colors">Battery Service</li>
                </ul>
              </div>
              <div>
                <h4 className="font-bold mb-6 text-lg">Company</h4>
                <ul className="space-y-4 text-slate-400">
                  <li className="hover:text-emerald-500 cursor-pointer transition-colors">About Us</li>
                  <li className="hover:text-emerald-500 cursor-pointer transition-colors">Contact</li>
                  <li className="hover:text-emerald-500 cursor-pointer transition-colors">Privacy Policy</li>
                  <li className="hover:text-emerald-500 cursor-pointer transition-colors">Terms of Service</li>
                </ul>
              </div>
            </div>
            <div className="mt-16 pt-8 border-t border-slate-800 text-center text-slate-500 text-sm">
              © {new Date().getFullYear()} AutoFix Onsite Repair. All rights reserved.
            </div>
          </div>
        </footer>
      </div>
    </Router>
  );
}