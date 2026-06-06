import { useState, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';

export default function Register() {
  const [formData, setFormData] = useState({ username: '', email: '', password: '', gcash_number: '' });
  const [error, setError] = useState('');
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post('http://localhost:8000/api/auth/register/', formData);
      login(res.data.user, res.data.access);
      navigate('/'); 
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed');
    }
  };

  return (
    <div className="flex min-h-screen bg-white flex-row-reverse">
      
      {/* KANANG SEKSYON: Register Form */}
      <div className="flex flex-col justify-center items-center w-full lg:w-1/2 px-6 sm:px-12 md:px-24 bg-white z-10">
        <div className="w-full max-w-md">
          
          {/* Header */}
          <div className="mb-8">
            <h2 className="text-3xl font-bold text-stone-900 tracking-tight">Create your account</h2>
            <p className="text-stone-500 text-sm mt-2">Join PlantSwap today and start trading with locals.</p>
          </div>

          {/* Error Alert */}
          {error && (
            <div className="bg-red-50 border-l-4 border-red-500 p-3 rounded-r-md mb-6">
              <p className="text-red-700 text-sm font-medium">{error}</p>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-stone-700 mb-1.5">Username</label>
              <input 
                type="text" 
                placeholder="Choose a unique username" 
                className="w-full p-3 bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-700 text-stone-900 placeholder-stone-400 transition-all duration-200" 
                onChange={e => setFormData({...formData, username: e.target.value})} 
                required 
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-stone-700 mb-1.5">Email Address</label>
              <input 
                type="email" 
                placeholder="you@example.com" 
                className="w-full p-3 bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-700 text-stone-900 placeholder-stone-400 transition-all duration-200" 
                onChange={e => setFormData({...formData, email: e.target.value})} 
                required 
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-stone-700 mb-1.5">Password</label>
              <input 
                type="password" 
                placeholder="••••••••" 
                className="w-full p-3 bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-700 text-stone-900 placeholder-stone-400 transition-all duration-200" 
                onChange={e => setFormData({...formData, password: e.target.value})} 
                required 
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-stone-700 mb-1.5">GCash Number (for rewards)</label>
              <input 
                type="text" 
                placeholder="e.g., 0917XXXXXXX" 
                className="w-full p-3 bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-700 text-stone-900 placeholder-stone-400 transition-all duration-200" 
                onChange={e => setFormData({...formData, gcash_number: e.target.value})} 
                required 
              />
            </div>
            
            {/* Register Button */}
            <button 
              type="submit" 
              className="w-full bg-[#244c40] text-white p-3 rounded-xl font-semibold shadow-md hover:bg-[#1a382f] transition-all duration-200 transform active:scale-[0.99] mt-6"
            >
              Create Account
            </button>
          </form>

          {/* Footer */}
          <p className="text-center text-sm text-stone-500 mt-8">
            Already have an account?{' '}
            <Link to="/login" className="text-emerald-700 font-semibold hover:underline transition-colors">
              Login
            </Link>
          </p>
        </div>
      </div>

      {/* KALIWANG SEKSYON: Nature Background Panel (Nasa kaliwa naman ito) */}
      <div 
        className="hidden lg:flex flex-col justify-end w-1/2 bg-cover bg-center p-12 relative"
        style={{ backgroundImage: 'url("https://images.unsplash.com/photo-1545241047-6083a3684587?q=80&w=1920&auto=format&fit=crop")' }}
      >
        {/* Dark overlay */}
        <div className="absolute inset-0 bg-black/40"></div>

        {/* Branding Content */}
        <div className="relative z-10 text-white max-w-xl">
          <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-md px-4 py-1.5 rounded-full text-xs font-medium border border-white/20 mb-4 shadow-sm">
            <span className="flex h-2 w-2 rounded-full bg-emerald-400 animate-pulse"></span>
            Join the greenest marketplace
          </div>
          
          <h1 className="text-4xl lg:text-5xl font-bold leading-tight tracking-tight mb-4">
            Turn Propagation<br />Into Premium Rewards.
          </h1>
          
          <p className="text-white/80 text-sm md:text-base leading-relaxed">
            Earn points and GCash rewards as you trade healthy cuts, share care tips, and contribute to a healthier, greener community ecosystem.
          </p>
        </div>
      </div>

    </div>
  );
}