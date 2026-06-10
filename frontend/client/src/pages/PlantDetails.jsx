import { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';

export default function PlantDetails() {
  const { id } = useParams();
  const [plant, setPlant] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showTradeModal, setShowTradeModal] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [myPlants, setMyPlants] = useState([]);
  const [selectedOffer, setSelectedOffer] = useState('');
  const { user, token } = useContext(AuthContext);
  const navigate = useNavigate();

  const fetchMyPlants = async () => {
    try {
      const response = await axios.get('http://localhost:8000/api/plants/?mine=true', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setMyPlants(response.data);
      if (response.data.length > 0) {
        setSelectedOffer(response.data[0].id);
      }
    } catch (err) {
      console.error('Error fetching your plants:', err);
    }
  };

  useEffect(() => {
    const fetchPlant = async () => {
      try {
        const response = await axios.get(`http://localhost:8000/api/plants/${id}/`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setPlant(response.data);
      } catch (err) {
        console.error('Error fetching plant:', err);
      } finally {
        setLoading(false);
      }
    };

    if (token) {
      fetchPlant();
      fetchMyPlants();
    }
  }, [id, token]);

  const handleTradeRequest = async () => {
    if (!selectedOffer) {
      alert('Please select one of your plants to offer for trade.');
      return;
    }

    setActionLoading(true);
    try {
      await axios.post(
        'http://localhost:8000/api/trades/',
        { plant: plant.id, offered_plant: selectedOffer },
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );
      alert('🌱 Trade request sent successfully! The owner will be notified.');
      setShowTradeModal(false);
    } catch (err) {
      console.error('Trade request error:', err);
      let errorMsg = 'Failed to send trade request. Please try again.';
      if (err.response?.data) {
        errorMsg = typeof err.response.data === 'object'
          ? JSON.stringify(err.response.data)
          : err.response.data.detail || errorMsg;
      }
      alert(`Error: ${errorMsg}`);
    } finally {
      setActionLoading(false);
    }
  };

  const handleContactOwner = async () => {
    if (!plant) return;
    setActionLoading(true);
    try {
      const response = await axios.post(
        `http://localhost:8000/api/plants/${plant.id}/contact-owner/`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      const tradeId = response.data.id;
      if (tradeId) {
        navigate(`/trades/${tradeId}`);
      } else {
        alert('✅ Contact thread opened. Please check your trades.');
      }
    } catch (err) {
      console.error('Contact owner error:', err);
      let errorMsg = 'Failed to contact the owner. Please try again.';
      if (err.response?.data) {
        errorMsg = typeof err.response.data === 'object'
          ? JSON.stringify(err.response.data)
          : err.response.data.detail || errorMsg;
      }
      alert(`Error: ${errorMsg}`);
    } finally {
      setActionLoading(false);
    }
  };

  const handleBuy = async () => {
    if (!plant?.active_sale) return;
    const confirmed = window.confirm(`Buy ${plant.name} for ₱${plant.active_sale.price}?`);
    if (!confirmed) return;

    setActionLoading(true);
    try {
      await axios.post(
        `http://localhost:8000/api/sales/${plant.active_sale.id}/set-buyer/`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      alert('🎉 Purchase request sent! Check your sales/orders for updates.');
      const response = await axios.get(`http://localhost:8000/api/plants/${id}/`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setPlant(response.data);
    } catch (err) {
      console.error('Buy error:', err);
      let errorMsg = 'Failed to buy this plant. Please try again.';
      if (err.response?.data) {
        errorMsg = typeof err.response.data === 'object'
          ? JSON.stringify(err.response.data)
          : err.response.data.detail || errorMsg;
      }
      alert(`Error: ${errorMsg}`);
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-stone-50 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-[#244c40]"></div>
          <p className="text-stone-500 mt-4">Loading plant details...</p>
        </div>
      </div>
    );
  }

  if (!plant) {
    return (
      <div className="min-h-screen bg-stone-50 flex items-center justify-center">
        <div className="text-center max-w-md">
          <div className="text-6xl mb-4">🌱</div>
          <h2 className="text-2xl font-bold text-stone-900 mb-2">Plant Not Found</h2>
          <p className="text-stone-500 mb-6">The plant you're looking for doesn't exist or has been removed.</p>
          <Link 
            to="/marketplace"
            className="inline-block bg-[#244c40] text-white px-6 py-3 rounded-xl font-semibold hover:bg-[#1a382f] transition-all duration-200"
          >
            Back to Marketplace
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-stone-50 text-stone-900 font-sans">
      
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <Link to="/marketplace" className="inline-flex items-center gap-2 text-sm font-medium text-stone-500 hover:text-[#244c40] transition-colors group">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4 transform group-hover:-translate-x-0.5 transition-transform">
            <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5 3 12m0 0 7.5-7.5M3 12h18" />
          </svg>
          Back to Marketplace
        </Link>
      </div>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12">
          
          {/* Left Column: Image */}
          <div className="space-y-4">
            <div className="aspect-square bg-white border border-stone-200/60 rounded-2xl overflow-hidden shadow-sm">
              {plant.image_url ? (
                <img 
                  src={plant.image_url} 
                  alt={plant.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-stone-50">
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1} stroke="currentColor" className="w-24 h-24 text-stone-300">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 15a4.5 4.5 0 0 0 4.5 4.5H18a3.75 3.75 0 0 0 1.95-6.9c.09-.4.15-.81.15-1.25a6 6 0 0 0-11.66-2.51 3.75 3.75 0 0 0-6.9 1.84c0 .26.03.51.08.77A4.5 4.5 0 0 0 2.25 15Z" />
                  </svg>
                </div>
              )}
            </div>
          </div>

          {/* Right Column: Details */}
          <div className="space-y-6">
            
            {/* Header Section */}
            <div>
              <div className="flex items-start justify-between gap-4 mb-4">
                <div className="flex-1">
                  <h1 className="text-3xl font-bold text-stone-950 tracking-tight mb-2">{plant.name}</h1>
                  <div className="flex items-center gap-3">
                    <span className="bg-emerald-50 text-emerald-800 px-3 py-1 rounded-full text-xs font-bold border border-emerald-100/50">
                      {plant.status}
                    </span>
                    <span className="text-sm text-stone-500">
                      Listed {new Date(plant.created_at).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              </div>

              <p className="text-stone-600 leading-relaxed text-base">{plant.description}</p>
            </div>

            {/* Owner Information Card */}
            <div className="bg-white border border-stone-200/60 rounded-2xl p-6 shadow-sm">
              <h3 className="text-xs font-bold uppercase tracking-wider text-stone-400 mb-4">Plant Owner</h3>
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-[#244c40] flex items-center justify-center text-white font-bold text-lg">
                  {plant.owner_name?.charAt(0).toUpperCase() || 'P'}
                </div>
                <div className="flex-1">
                  <p className="font-semibold text-stone-900">{plant.owner_name}</p>
                  <p className="text-sm text-stone-500">Verified Collector</p>
                </div>
                <div className="flex items-center gap-1 text-amber-600">
                  <span className="text-sm font-bold">⭐ 5.0</span>
                </div>
              </div>
              {plant.active_sale && (
                <div className="mt-5 rounded-2xl border border-amber-200/80 bg-amber-50 p-4">
                  <p className="text-sm font-semibold text-amber-900">For sale now</p>
                  <p className="text-2xl font-bold text-stone-950">₱{plant.active_sale.price}</p>
                  <p className="text-xs text-amber-700 mt-1">Buy this plant directly from the owner.</p>
                </div>
              )}
            </div>

            {/* Action Buttons */}
            <div className="space-y-3">
              {plant.owner !== user?.id ? (
                <>
                  {plant.active_sale && (
                    <button
                      onClick={handleBuy}
                      disabled={actionLoading}
                      className="w-full bg-amber-600 text-white py-3.5 rounded-xl font-semibold shadow-md hover:bg-amber-700 transition-all duration-200 transform active:scale-[0.99] flex items-center justify-center gap-2"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v3m0 12v3m9-9h-3M6 12H3m15.364-6.364-2.121 2.121M8.757 15.243 6.636 17.364m0-10.728 2.121 2.121M17.243 15.243l2.121 2.121" />
                      </svg>
                      Buy for ₱{plant.active_sale.price}
                    </button>
                  )}

                  <button 
                    onClick={() => setShowTradeModal(true)}
                    className="w-full bg-[#244c40] text-white py-3.5 rounded-xl font-semibold shadow-md hover:bg-[#1a382f] transition-all duration-200 transform active:scale-[0.99] flex items-center justify-center gap-2"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M7.5 21 3 16.5m0 0L7.5 12M3 16.5h13.5m0-13.5L21 7.5m0 0L16.5 12M21 7.5H7.5" />
                    </svg>
                    Request Trade
                  </button>

                  <button 
                    onClick={handleContactOwner}
                    disabled={actionLoading}
                    className="w-full bg-white text-stone-700 border border-stone-200 py-3.5 rounded-xl font-semibold hover:bg-stone-50 hover:border-stone-300 transition-all duration-200 flex items-center justify-center gap-2"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M8.625 12a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm0 0H8.25m4.125 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm0 0H12m4.125 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm0 0h-.375M21 12c0 4.556-4.03 8.25-9 8.25a9.764 9.764 0 0 1-2.555-.337A5.972 5.972 0 0 1 5.41 20.97a5.969 5.969 0 0 1-.474-.065 4.48 4.48 0 0 0 .978-2.025c.09-.457-.133-.901-.467-1.226C3.93 16.178 3 14.189 3 12c0-4.556 4.03-8.25 9-8.25s9 3.694 9 8.25Z" />
                    </svg>
                    Message Owner
                  </button>
                </>
              ) : (
                <div className="bg-amber-50 border border-amber-200/60 rounded-xl p-4 text-center">
                  <p className="text-amber-800 text-sm font-medium">📌 This is your listing</p>
                  <p className="text-amber-600 text-xs mt-1">You can edit or remove this plant from your dashboard</p>
                </div>
              )}
            </div>

            {/* Additional Info */}
            <div className="bg-stone-50 border border-stone-100 rounded-2xl p-6">
              <h3 className="text-xs font-bold uppercase tracking-wider text-stone-400 mb-4">Listing Details</h3>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-stone-500">Listing ID</span>
                  <span className="font-mono text-stone-700">#{plant.id}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-stone-500">Status</span>
                  <span className="text-emerald-700 font-semibold capitalize">{plant.status}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-stone-500">Date Listed</span>
                  <span className="text-stone-700">{new Date(plant.created_at).toLocaleDateString()}</span>
                </div>
              </div>
            </div>

          </div>
        </div>
      </main>

      {/* Trade Request Modal */}
      {showTradeModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl">
            <h3 className="text-xl font-bold text-stone-900 mb-2">Confirm Trade Request</h3>
            <p className="text-stone-500 text-sm mb-4">
              Send a trade request to <span className="font-semibold text-stone-900">{plant.owner_name}</span> for <span className="font-semibold text-stone-900">{plant.name}</span>.
            </p>

            <div className="space-y-4 mb-6">
              <label className="block text-sm font-medium text-stone-700">Select your offered plant</label>
              {myPlants.length > 0 ? (
                <select
                  value={selectedOffer}
                  onChange={(e) => setSelectedOffer(e.target.value)}
                  className="w-full border border-stone-300 rounded-2xl px-4 py-3 text-sm text-stone-900 focus:outline-none focus:ring-2 focus:ring-[#244c40]"
                >
                  {myPlants.map((myPlant) => (
                    <option key={myPlant.id} value={myPlant.id}>
                      {myPlant.name}
                    </option>
                  ))}
                </select>
              ) : (
                <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
                  You don&apos;t have any available plants to offer yet. List a plant first to request this trade.
                </div>
              )}
            </div>

            <div className="flex gap-3">
              <button 
                onClick={() => setShowTradeModal(false)}
                className="flex-1 bg-stone-100 text-stone-700 py-2.5 rounded-xl font-semibold hover:bg-stone-200 transition-all duration-200"
              >
                Cancel
              </button>
              <button 
                onClick={handleTradeRequest}
                disabled={actionLoading || myPlants.length === 0}
                className="flex-1 bg-[#244c40] text-white py-2.5 rounded-xl font-semibold hover:bg-[#1a382f] transition-all duration-200 disabled:cursor-not-allowed disabled:bg-stone-300"
              >
                Send Request
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}