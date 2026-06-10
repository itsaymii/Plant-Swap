import { useState, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';

export default function Login() {
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    try {
      const res = await axios.post('http://localhost:8000/api/auth/login/', formData);

      const user = res.data.user;
      const accessToken = res.data.access;

      login(user, accessToken);

      const isAdmin = user?.is_admin === true || user?.is_staff === true || user?.is_superuser === true;

      if (isAdmin) {
        navigate('/admin/dashboard', { replace: true });
      } else {
        navigate('/marketplace', { replace: true });
      }
    } catch (err) {
      console.error('Login error:', err);
      setError(err.response?.data?.detail || 'Login failed. Please check your credentials.');
    }
  };

  return (
    <div className="flex min-h-screen bg-white">
      <div className="flex flex-col justify-center items-center w-full lg:w-1/2 px-6 sm:px-12 md:px-24 bg-white z-10">
        <div className="w-full max-w-md">
          <div className="mb-8">
            <h2 className="text-3xl font-bold text-stone-900 tracking-tight">Welcome back</h2>
            <p className="text-stone-500 text-sm mt-2">
              Sign in to continue trading with the community.
            </p>
          </div>

          {error && (
            <div className="bg-red-50 border-l-4 border-red-500 p-3 rounded-r-md mb-6">
              <p className="text-red-700 text-sm font-medium">{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-stone-700 mb-1.5">
                Email Address
              </label>
              <input
                type="email"
                placeholder="you@example.com"
                className="w-full p-3 bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-700 text-stone-900 placeholder-stone-400 transition-all duration-200"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-stone-700 mb-1.5">
                Password
              </label>
              <input
                type="password"
                placeholder="••••••••"
                className="w-full p-3 bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-700 text-stone-900 placeholder-stone-400 transition-all duration-200"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                required
              />
            </div>

            <button
              type="submit"
              className="w-full bg-[#244c40] text-white p-3 rounded-xl font-semibold shadow-md hover:bg-[#1a382f] transition-all duration-200 transform active:scale-[0.99] mt-6"
            >
              Sign In
            </button>
          </form>

          <p className="text-center text-sm text-stone-500 mt-8">
            Don&apos;t have an account?{' '}
            <Link to="/register" className="text-emerald-700 font-semibold hover:underline transition-colors">
              Register Now
            </Link>
          </p>
        </div>
      </div>

      <div
        className="hidden lg:flex flex-col justify-end w-1/2 bg-cover bg-center p-12 relative"
        style={{
          backgroundImage:
            'url("https://images.unsplash.com/photo-1463936575829-25148e1db1b8?q=80&w=1920&auto=format&fit=crop")',
        }}
      >
        <div className="absolute inset-0 bg-black/40"></div>

        <div className="relative z-10 text-white max-w-xl">
          <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-md px-4 py-1.5 rounded-full text-xs font-medium border border-white/20 mb-4 shadow-sm">
            <span className="flex h-2 w-2 rounded-full bg-emerald-400"></span>
            Premium Plant Marketplace
          </div>

          <h1 className="text-4xl lg:text-5xl font-bold leading-tight tracking-tight mb-4">
            Grow Your Collection,<br />Earn Your Rewards.
          </h1>

          <p className="text-white/80 text-sm md:text-base leading-relaxed">
            Connect with local plantitos and plantitas. Swap healthy cuts and turn your passion for green spaces into real value.
          </p>
        </div>
      </div>
    </div>
  );
}