import { useContext } from 'react';
import { Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

export default function Home() {
  const { user, logout } = useContext(AuthContext);

  return (
    <div className="min-h-screen bg-stone-50 text-stone-900 font-sans">
      {/* GLOBAL NAVIGATION HEADER */}
      <header className="sticky top-0 bg-white/80 backdrop-blur-md border-b border-stone-100 z-50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex justify-between items-center">
          
          {/* Logo & Brand */}
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-[#244c40] flex items-center justify-center text-white font-bold text-sm">
              P
            </div>
            <span className="text-xl font-bold tracking-tight text-stone-900">PlantSwap Marketplace</span>
          </div>

          {/* User Controls & Points */}
          <div className="flex items-center gap-4 sm:gap-6">
            
            {/* Minimalist Points Badge */}
            <div className="flex items-center gap-1.5 bg-amber-50 border border-amber-200/60 px-3 py-1 rounded-full text-xs font-bold text-amber-800 shadow-sm">
              <span>⭐</span>
              <span>{user?.points || 0} Points</span>
            </div>

            {/* User Profile Info */}
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-emerald-500"></div>
              <span className="text-sm font-medium text-stone-600">
                Hi, <span className="text-stone-900 font-semibold">{user?.username || 'Collector'}</span>!
              </span>
            </div>
            
            {/* Logout Trigger */}
            <button 
              onClick={logout} 
              className="text-sm font-medium text-stone-400 hover:text-red-600 transition-colors duration-200"
            >
              Logout
            </button>
          </div>

        </div>
      </header>

      {/* MAIN LAYOUT CONTENT */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        
        {/* HERO / WELCOME BANNER SECTION */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between border-b border-stone-200/60 pb-8 mb-10 gap-6">
          <div>
            <h2 className="text-3xl font-bold text-stone-950 tracking-tight">Marketplace Feed</h2>
            <p className="text-stone-500 text-sm mt-1">Explore green cuts, trade healthy propagations, or grow your collection.</p>
          </div>
          
          <div>
            <Link 
              to="/list-plant" 
              className="inline-flex items-center gap-2 bg-[#244c40] text-white px-5 py-2.5 rounded-xl text-sm font-semibold shadow-sm hover:bg-[#1a382f] transition-all duration-200 active:scale-[0.98]"
            >
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
              </svg>
              List a New Plant
            </Link>
          </div>
        </div>

        {/* FEED SECTION (Week 2 Feature Area) */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-stone-400">Recent Collections</h3>
            <span className="text-xs bg-stone-200/50 text-stone-600 px-2.5 py-0.5 rounded-full font-medium">Coming Soon</span>
          </div>

          {/* Premium Minimalist Empty State Placeholder Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((item) => (
              <div 
                key={item} 
                className="group border border-stone-200/60 rounded-2xl bg-white p-4 flex flex-col gap-4 relative overflow-hidden opacity-60 pointer-events-none select-none transition-all duration-300"
              >
                {/* Simulated Image Box */}
                <div className="w-full h-48 rounded-xl bg-stone-50 border border-stone-100 flex items-center justify-center relative overflow-hidden">
                  <div className="absolute inset-0 bg-gradient-to-br from-transparent to-stone-100/50"></div>
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1} stroke="currentColor" className="w-8 h-8 text-stone-300">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 15a4.5 4.5 0 0 0 4.5 4.5H18a3.75 3.75 0 0 0 1.95-6.9c.09-.4.15-.81.15-1.25a6 6 0 0 0-11.66-2.51 3.75 3.75 0 0 0-6.9 1.84c0 .26.03.51.08.77A4.5 4.5 0 0 0 2.25 15Z" />
                  </svg>
                </div>
                
                {/* Simulated Metadata */}
                <div className="space-y-2">
                  <div className="h-4 bg-stone-100 rounded w-2/3"></div>
                  <div className="h-3 bg-stone-50 rounded w-1/2"></div>
                </div>
                
                {/* Simulated Footer */}
                <div className="flex items-center justify-between border-t border-stone-100 pt-3 mt-1">
                  <div className="h-4 bg-stone-100 rounded w-1/4"></div>
                  <div className="h-6 bg-stone-100 rounded-full w-16"></div>
                </div>
              </div>
            ))}
          </div>

          {/* Central Notification for Week 2 */}
          <div className="mt-8 p-6 bg-white border border-stone-200/60 rounded-2xl text-center shadow-sm max-w-md mx-auto">
            <p className="text-stone-800 font-semibold text-sm">🌱 Feature Notice</p>
            <p className="text-stone-500 text-xs mt-1">
              Active marketplace data injection and interactive plant listings will be deployed in Week 2 architecture.
            </p>
          </div>

        </div>

      </main>
    </div>
  );
}