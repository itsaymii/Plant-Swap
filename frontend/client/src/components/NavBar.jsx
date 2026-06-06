import { Link } from 'react-router-dom';
import { useState } from 'react';

export default function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const scrollToSection = (sectionId) => {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
      setIsMenuOpen(false);
    }
  };

  return (
    <nav className="bg-white shadow-md sticky top-0 z-50">
      <div className="container mx-auto px-6 py-4">
        <div className="flex justify-between items-center">
          {/* Logo */}
          <Link to="/" className="text-2xl font-bold text-green-800 hover:text-green-600 transition">
            🌱 PlantSwap
          </Link>

          {/* Desktop Menu */}
          <div className="hidden md:flex items-center gap-6">
            <button 
              onClick={() => scrollToSection('how-it-works')}
              className="text-gray-700 font-semibold hover:text-green-600 transition"
            >
              How It Works
            </button>
            <button 
              onClick={() => scrollToSection('features')}
              className="text-gray-700 font-semibold hover:text-green-600 transition"
            >
              Features
            </button>
            <Link to="/login" className="px-4 py-2 text-green-700 font-semibold hover:text-green-900 transition">
              Sign In
            </Link>
            <Link to="/register" className="px-5 py-2 bg-green-600 text-white rounded-lg font-bold hover:bg-green-700 shadow-md transition">
              Sign Up Free
            </Link>
          </div>

          {/* Mobile Menu Button */}
          <button 
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="md:hidden text-gray-700 focus:outline-none"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              {isMenuOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
        </div>

        {/* Mobile Menu */}
        {isMenuOpen && (
          <div className="md:hidden mt-4 pb-4 border-t border-gray-200">
            <div className="flex flex-col gap-3 mt-4">
              <button 
                onClick={() => scrollToSection('how-it-works')}
                className="text-left text-gray-700 font-semibold hover:text-green-600 py-2"
              >
                How It Works
              </button>
              <button 
                onClick={() => scrollToSection('features')}
                className="text-left text-gray-700 font-semibold hover:text-green-600 py-2"
              >
                Features
              </button>
              <Link to="/login" className="text-left text-green-700 font-semibold hover:text-green-900 py-2">
                Sign In
              </Link>
              <Link to="/register" className="text-center px-5 py-2 bg-green-600 text-white rounded-lg font-bold hover:bg-green-700">
                Sign Up Free
              </Link>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}