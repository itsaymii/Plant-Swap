import { useState, useEffect } from 'react';
import { getFeaturedListings } from '../services/subscriptionService';
import { Link } from 'react-router-dom';

export default function FeaturedListings() {
  const [featured, setFeatured] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchFeatured = async () => {
      try {
        const data = await getFeaturedListings();
        setFeatured(data);
      } catch (err) {
        console.error('Error fetching featured listings:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchFeatured();
  }, []);

  if (loading || featured.length === 0) return null;

  return (
    <div className="mb-12">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-stone-900 flex items-center gap-2">
            <span>⭐ Featured Plants</span>
            <span className="text-xs bg-emerald-100 text-emerald-800 px-3 py-1 rounded-full font-semibold">Premium</span>
          </h2>
          <p className="text-stone-500 text-sm mt-1">Curated listings from premium members</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {featured.map((listing) => (
          <Link 
            key={listing.id} 
            to={`/plant/${listing.plant}`}
            className="group relative overflow-hidden rounded-2xl border-2 border-amber-200 bg-gradient-to-br from-amber-50 to-white hover:shadow-xl transition-all duration-300"
          >
            {/* Featured Badge */}
            <div className="absolute top-3 right-3 z-10 bg-amber-500 text-white px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1">
              <span>⭐</span> Featured
            </div>

            {/* Image */}
            {listing.plant_image && (
              <div className="relative h-40 overflow-hidden bg-stone-100">
                <img 
                  src={listing.plant_image} 
                  alt={listing.plant_name}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                />
              </div>
            )}

            {/* Content */}
            <div className="p-4">
              <h3 className="font-bold text-stone-900 truncate group-hover:text-[#244c40] transition-colors">
                {listing.plant_name}
              </h3>

              {/* Stats */}
              <div className="flex gap-2 mt-3 text-xs text-stone-600">
                <span className="flex items-center gap-1">
                  <span className="text-lg">👁️</span> {listing.views_count}
                </span>
                <span className="flex items-center gap-1">
                  <span className="text-lg">🔗</span> {listing.clicks_count}
                </span>
              </div>

              {/* Days Remaining */}
              <div className="mt-3 pt-3 border-t border-amber-100">
                <p className="text-xs text-amber-700 font-semibold">
                  ⏰ Expires: {new Date(listing.end_date).toLocaleDateString()}
                </p>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
