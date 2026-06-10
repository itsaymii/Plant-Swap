import { useState, useEffect, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom'; 
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';

export default function Home() {
  const [plants, setPlants] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user, token, logout } = useContext(AuthContext);
  const navigate = useNavigate(); 

  useEffect(() => {
    const fetchPlants = async () => {
      try {
        const response = await axios.get('http://localhost:8000/api/plants/', {
          headers: { Authorization: `Bearer ${token}` }
        });
        setPlants(response.data);
      } catch (err) {
        console.error('Error fetching plants:', err);
      } finally {
        setLoading(false);
      }
    };

    if (token) {
      fetchPlants();
    }
  }, [token]);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-stone-50 text-stone-900 font-sans">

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

        {/* FEED SECTION */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-stone-400">Recent Collections</h3>
            <span className="text-xs bg-stone-200/50 text-stone-600 px-2.5 py-0.5 rounded-full font-medium">
              {plants.length} {plants.length === 1 ? 'Plant' : 'Plants'}
            </span>
          </div>

          {/* Loading State */}
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3].map((item) => (
                <div 
                  key={item} 
                  className="group border border-stone-200/60 rounded-2xl bg-white p-4 flex flex-col gap-4 relative overflow-hidden opacity-60 pointer-events-none select-none transition-all duration-300"
                >
                  <div className="w-full h-48 rounded-xl bg-stone-50 border border-stone-100 flex items-center justify-center relative overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-br from-transparent to-stone-100/50"></div>
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1} stroke="currentColor" className="w-8 h-8 text-stone-300">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 15a4.5 4.5 0 0 0 4.5 4.5H18a3.75 3.75 0 0 0 1.95-6.9c.09-.4.15-.81.15-1.25a6 6 0 0 0-11.66-2.51 3.75 3.75 0 0 0-6.9 1.84c0 .26.03.51.08.77A4.5 4.5 0 0 0 2.25 15Z" />
                    </svg>
                  </div>
                  <div className="space-y-2">
                    <div className="h-4 bg-stone-100 rounded w-2/3"></div>
                    <div className="h-3 bg-stone-50 rounded w-1/2"></div>
                  </div>
                  <div className="flex items-center justify-between border-t border-stone-100 pt-3 mt-1">
                    <div className="h-4 bg-stone-100 rounded w-1/4"></div>
                    <div className="h-6 bg-stone-100 rounded-full w-16"></div>
                  </div>
                </div>
              ))}
            </div>
          ) : plants.length === 0 ? (
            /* Empty State */
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3].map((item) => (
                <div 
                  key={item} 
                  className="group border border-stone-200/60 rounded-2xl bg-white p-4 flex flex-col gap-4 relative overflow-hidden opacity-60 pointer-events-none select-none transition-all duration-300"
                >
                  <div className="w-full h-48 rounded-xl bg-stone-50 border border-stone-100 flex items-center justify-center relative overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-br from-transparent to-stone-100/50"></div>
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1} stroke="currentColor" className="w-8 h-8 text-stone-300">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 15a4.5 4.5 0 0 0 4.5 4.5H18a3.75 3.75 0 0 0 1.95-6.9c.09-.4.15-.81.15-1.25a6 6 0 0 0-11.66-2.51 3.75 3.75 0 0 0-6.9 1.84c0 .26.03.51.08.77A4.5 4.5 0 0 0 2.25 15Z" />
                    </svg>
                  </div>
                  <div className="space-y-2">
                    <div className="h-4 bg-stone-100 rounded w-2/3"></div>
                    <div className="h-3 bg-stone-50 rounded w-1/2"></div>
                  </div>
                  <div className="flex items-center justify-between border-t border-stone-100 pt-3 mt-1">
                    <div className="h-4 bg-stone-100 rounded w-1/4"></div>
                    <div className="h-6 bg-stone-100 rounded-full w-16"></div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            /* Actual Plant Cards */
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {plants.map((plant) => (
                <div 
                  key={plant.id} 
                  className="group border border-stone-200/60 rounded-2xl bg-white p-4 flex flex-col gap-4 relative overflow-hidden hover:shadow-md hover:border-stone-300 transition-all duration-300"
                >
                  {/* Plant Image */}
                  <div className="w-full h-48 rounded-xl bg-stone-50 border border-stone-100 flex items-center justify-center relative overflow-hidden">
                    {plant.image_url ? (
                      <img 
                        src={plant.image_url} 
                        alt={plant.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    ) : (
                      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1} stroke="currentColor" className="w-12 h-12 text-stone-300">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 15a4.5 4.5 0 0 0 4.5 4.5H18a3.75 3.75 0 0 0 1.95-6.9c.09-.4.15-.81.15-1.25a6 6 0 0 0-11.66-2.51 3.75 3.75 0 0 0-6.9 1.84c0 .26.03.51.08.77A4.5 4.5 0 0 0 2.25 15Z" />
                      </svg>
                    )}
                  </div>
                  
                  {/* Plant Metadata */}
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <h4 className="font-bold text-stone-900 text-base tracking-tight line-clamp-1">{plant.name}</h4>
                      <span className="bg-emerald-50 text-emerald-800 px-2 py-0.5 rounded-full text-xs font-bold border border-emerald-100/50 shrink-0">
                        {plant.status}
                      </span>
                    </div>
                    <p className="text-stone-500 text-sm line-clamp-2 leading-relaxed">{plant.description}</p>
                  </div>
                  
                  {/* Footer */}
                  <div className="flex items-center justify-between border-t border-stone-100 pt-3 mt-1">
                    <div className="text-xs text-stone-500">
                      <span className="font-medium text-stone-700">Owner:</span> {plant.owner_name}
                    </div>
                    <button 
                      onClick={() => navigate(`/plant/${plant.id}`)}
                      className="text-xs font-semibold text-[#244c40] hover:text-[#1a382f] transition-colors"
                    >
                      View →
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Empty State Message */}
          {!loading && plants.length === 0 && (
            <div className="mt-8 p-6 bg-white border border-stone-200/60 rounded-2xl text-center shadow-sm max-w-md mx-auto">
              <p className="text-stone-800 font-semibold text-sm">🌱 No Plants Listed Yet</p>
              <p className="text-stone-500 text-xs mt-1">
                Be the first to list a plant and earn +10 points!
              </p>
            </div>
          )}

        </div>

      </main>
    </div>
  );
}