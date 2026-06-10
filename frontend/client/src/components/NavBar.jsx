import { Link, useLocation } from 'react-router-dom';
import { useState, useContext, useRef, useEffect } from 'react';
import { AuthContext } from '../context/AuthContext';
import logoImage from '../assets/logo.png';

export default function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const { token, user, logout } = useContext(AuthContext);
  const location = useLocation();
  const profileRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setIsProfileOpen(false);
      }
    };

    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, []);

  const isAdminUser =
    user?.is_admin === true ||
    user?.is_staff === true ||
    user?.is_superuser === true;

  if (
    location.pathname === '/login' ||
    location.pathname === '/register' ||
    location.pathname.startsWith('/admin') ||
    isAdminUser
  ) {
    return null;
  }

  const handleLogout = () => {
    logout();
  };

  const scrollToSection = (sectionId) => {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
      setIsMenuOpen(false);
    }
  };

  return (
    <nav className="bg-white/80 backdrop-blur-md border-b border-stone-100 sticky top-0 z-50">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex flex-col justify-center">
        <div className="flex justify-between items-center">
          
          {/* Logo & Brand */}
          <Link to="/" className="flex items-center gap-2 group">
            <img src={logoImage} alt="PlantSwap logo" className="h-8 w-auto object-contain" />
            <span className="text-xl font-bold tracking-tight text-stone-900 group-hover:text-[#244c40] transition-colors">
              PlantSwap
            </span>
          </Link>

          {/* Desktop Menu Controls */}
          <div className="hidden md:flex items-center gap-6">
            {token ? (
              <>
                <Link to="/marketplace" className="text-sm font-medium text-stone-500 hover:text-stone-900 transition-colors">
                  Marketplace
                </Link>

                <Link to="/trades" className="text-sm font-medium text-stone-500 hover:text-stone-900 transition-colors">
                  My Trades
                </Link>

                <Link to="/rewards" className="text-sm font-medium text-stone-500 hover:text-stone-900 transition-colors">
                  Rewards
                </Link>

                <Link to="/subscriptions" className="px-4 py-2 bg-emerald-50 text-emerald-800 border border-emerald-100 rounded-xl text-sm font-semibold hover:bg-emerald-100 transition-colors">
                  Pro Plans
                </Link>
                <span className="hidden xl:inline-flex items-center rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-800 border border-amber-200 shadow-sm">
                  ⭐ {user?.points || 0} pts
                </span>
                <div className="relative" ref={profileRef}>
                  <button
                    type="button"
                    onClick={() => setIsProfileOpen((prev) => !prev)}
                    className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-stone-100 text-stone-800 font-semibold uppercase shadow-sm hover:bg-stone-200 transition"
                  >
                    {user?.username?.slice(0, 1) || 'U'}
                  </button>
                  {isProfileOpen && (
                    <div className="absolute right-0 mt-2 w-56 rounded-[28px] border border-stone-200 bg-white p-3 shadow-2xl ring-1 ring-black/5">
                      <div className="flex items-center gap-3 rounded-3xl bg-stone-50 p-3">
                        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-700 font-semibold uppercase shadow-sm">
                          {user?.username?.slice(0, 1) || 'U'}
                        </div>
                        <div className="overflow-hidden">
                          <p className="truncate text-sm font-semibold text-stone-900">{user?.username || 'User'}</p>
                          <p className="truncate text-xs text-stone-500">{user?.email || 'plantlover@example.com'}</p>
                        </div>
                      </div>
                      <div className="mt-3 space-y-1">
                        <Link
                          to="/dashboard"
                          onClick={() => setIsProfileOpen(false)}
                          className="block rounded-2xl px-4 py-3 text-sm text-stone-700 hover:bg-stone-50 transition"
                        >
                          Profile Settings
                        </Link>
                        <button
                          type="button"
                          onClick={handleLogout}
                          className="block w-full rounded-2xl px-4 py-3 text-left text-sm text-stone-700 hover:bg-stone-50 transition"
                        >
                          Logout
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <>
                <button 
                  onClick={() => scrollToSection('how-it-works')}
                  className="text-sm font-medium text-stone-500 hover:text-stone-900 transition-colors"
                >
                  How It Works
                </button>
                <button 
                  onClick={() => scrollToSection('features')}
                  className="text-sm font-medium text-stone-500 hover:text-stone-900 transition-colors"
                >
                  Features
                </button>
                <Link to="/login" className="text-sm font-semibold text-[#244c40] hover:text-[#1a382f] transition-colors">
                  Sign In
                </Link>
                <Link to="/register" className="bg-[#244c40] text-white px-4 py-2 rounded-xl text-sm font-semibold shadow-sm hover:bg-[#1a382f] transition-all duration-200 active:scale-[0.98]">
                  Sign Up Free
                </Link>
              </>
            )}
          </div>

          {/* Mobile Menu Toggle Button */}
          <button 
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="md:hidden text-stone-600 hover:text-stone-900 focus:outline-none p-1"
            aria-label="Toggle Navigation Menu"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              {isMenuOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Menu Container */}
      {isMenuOpen && (
        <div className="md:hidden bg-white border-b border-stone-100 px-4 pt-2 pb-6 absolute top-16 left-0 w-full shadow-lg transition-all duration-200">
          <div className="flex flex-col gap-3.5">
            {token ? (
              <>
                <Link 
                  to="/marketplace" 
                  onClick={() => setIsMenuOpen(false)}
                  className="text-base font-medium text-stone-600 hover:text-stone-900 py-1"
                >
                  Marketplace
                </Link>
                <Link 
                  to="/trades" 
                  onClick={() => setIsMenuOpen(false)}
                  className="text-base font-medium text-stone-600 hover:text-stone-900 py-1"
                >
                  My Trades
                </Link>
                <Link 
                  to="/rewards" 
                  onClick={() => setIsMenuOpen(false)}
                  className="text-base font-medium text-stone-600 hover:text-stone-900 py-1"
                >
                  Rewards
                </Link>
                <Link 
                  to="/leaderboard" 
                  onClick={() => setIsMenuOpen(false)}
                  className="text-base font-medium text-stone-600 hover:text-stone-900 py-1 flex items-center gap-2"
                >
                  <svg className="w-5 h-5 text-amber-500" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 14l9-5-9-5-9 5 9 5zm0 0l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14zm-4 6v-7.5l4-2.222" />
                  </svg>
                  Leaderboard
                </Link>
                <Link 
                  to="/subscriptions" 
                  onClick={() => setIsMenuOpen(false)}
                  className="text-center px-5 py-2.5 bg-emerald-50 text-emerald-800 border border-emerald-100 font-semibold rounded-xl"
                >
                  Pro Plans
                </Link>
                <div className="border-t border-stone-100 pt-3">
                  <button
                    type="button"
                    onClick={() => {
                      setIsMenuOpen(false);
                      handleLogout();
                    }}
                    className="w-full text-left px-5 py-2.5 text-base font-semibold text-stone-700 rounded-xl border border-stone-200 hover:bg-stone-50 transition"
                  >
                    Logout
                  </button>
                </div>
              </>
            ) : (
              <>
                <button 
                  onClick={() => scrollToSection('how-it-works')}
                  className="text-left text-base font-medium text-stone-600 hover:text-stone-900 py-1"
                >
                  How It Works
                </button>
                <button 
                  onClick={() => scrollToSection('features')}
                  className="text-left text-base font-medium text-stone-600 hover:text-stone-900 py-1"
                >
                  Features
                </button>
                <Link 
                  to="/login" 
                  onClick={() => setIsMenuOpen(false)}
                  className="text-base font-semibold text-[#244c40] py-1"
                >
                  Sign In
                </Link>
                <Link 
                  to="/register" 
                  onClick={() => setIsMenuOpen(false)}
                  className="text-center px-5 py-2.5 bg-[#244c40] text-white font-semibold rounded-xl shadow-sm"
                >
                  Sign Up Free
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}