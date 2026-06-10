import { useState, useEffect, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';

export default function Trades() {
  const [trades, setTrades] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [processingId, setProcessingId] = useState(null);
  const { user, token, logout, setUser } = useContext(AuthContext);
  const navigate = useNavigate();

  const refreshCurrentUser = async () => {
    if (!token) return;
    try {
      const response = await axios.get('http://localhost:8000/api/auth/user/', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setUser(response.data);
    } catch (err) {
      console.error('Error refreshing user:', err);
    }
  };

  const fetchTrades = async () => {
    try {
      const response = await axios.get('http://localhost:8000/api/trades/', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setTrades(response.data);
    } catch (err) {
      console.error('Error fetching trades:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) {
      fetchTrades();
    }
  }, [token]);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  // NEW: Quick accept/reject functions directly from the list
  const handleQuickAction = async (tradeId, newStatus, e) => {
    e.preventDefault(); // Prevent navigation to detail page
    e.stopPropagation();
    
    setProcessingId(tradeId);
    try {
      await axios.put(
        `http://localhost:8000/api/trades/${tradeId}/`,
        { status: newStatus },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      // Refresh the list
      await fetchTrades();
      if (newStatus === 'completed') {
        await refreshCurrentUser();
      }
      alert(`✅ Trade ${newStatus} successfully!`);
    } catch (err) {
      console.error('Error updating trade:', err);
      alert(err.response?.data?.detail || 'Failed to update trade');
    } finally {
      setProcessingId(null);
    }
  };

  const filteredTrades = trades.filter(trade => {
    if (filter === 'all') return true;
    return trade.status === filter;
  });

  // Helper: Check if current user is the owner of this trade
  const isTradeOwner = (trade) => String(trade.plant_owner) === String(user?.id);

  return (
    <div className="min-h-screen bg-stone-50 text-stone-900 font-sans">
      

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        
        {/* Header Section */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-stone-950 tracking-tight">Trade Requests</h1>
          <p className="text-stone-500 text-sm mt-1">Manage your trade requests and messages</p>
        </div>

        {/* Filter Tabs */}
        <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
          {[
            { value: 'all', label: 'All Trades' },
            { value: 'pending', label: 'Pending' },
            { value: 'accepted', label: 'Accepted' },
            { value: 'rejected', label: 'Rejected' },
            { value: 'completed', label: 'Completed' }
          ].map(tab => (
            <button
              key={tab.value}
              onClick={() => setFilter(tab.value)}
              className={`px-4 py-2 rounded-xl text-sm font-semibold whitespace-nowrap transition-all ${
                filter === tab.value
                  ? 'bg-[#244c40] text-white shadow-sm'
                  : 'bg-white text-stone-600 border border-stone-200 hover:border-stone-300'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Trades List */}
        {loading ? (
          <div className="text-center py-20">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-[#244c40]"></div>
            <p className="text-stone-500 mt-4">Loading trades...</p>
          </div>
        ) : filteredTrades.length === 0 ? (
          <div className="text-center py-20 bg-white border border-stone-200/60 rounded-2xl">
            <div className="text-6xl mb-4">🤝</div>
            <h3 className="text-xl font-bold text-stone-900 mb-2">No trades yet</h3>
            <p className="text-stone-500 mb-6">Start trading plants with the community!</p>
            <Link 
              to="/marketplace"
              className="inline-block bg-[#244c40] text-white px-6 py-3 rounded-xl font-semibold hover:bg-[#1a382f]"
            >
              Browse Marketplace
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredTrades.map(trade => {
              const isOwner = isTradeOwner(trade);
              const isPending = trade.status === 'pending';
              const isAccepted = trade.status === 'accepted';
              const isProcessing = processingId === trade.id;
              
              return (
                <Link
                  key={trade.id}
                  to={`/trades/${trade.id}`}
                  className="block bg-white border border-stone-200/60 rounded-2xl p-5 hover:shadow-md hover:border-stone-300 transition-all"
                >
                  <div className="flex items-start gap-4">
                    {/* Plant Image */}
                    <div className="w-20 h-20 rounded-xl bg-stone-100 overflow-hidden flex-shrink-0">
                      {trade.plant_image ? (
                        <img src={trade.plant_image} alt={trade.plant_name} className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-3xl">🪴</div>
                      )}
                    </div>

                    {/* Trade Info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <div className="flex items-center gap-2">
                          <h3 className="font-bold text-stone-900 text-lg truncate">{trade.plant_name}</h3>
                          {/* Role Badge */}
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                            isOwner 
                              ? 'bg-blue-50 text-blue-800 border-blue-200/60' 
                              : 'bg-purple-50 text-purple-800 border-purple-200/60'
                          }`}>
                            {isOwner ? '👤 OWNER' : '🙋 REQUESTER'}
                          </span>
                        </div>
                        <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold border ${
                          trade.status === 'pending' ? 'bg-amber-50 text-amber-800 border-amber-200/60' :
                          trade.status === 'accepted' ? 'bg-emerald-50 text-emerald-800 border-emerald-200/60' :
                          trade.status === 'rejected' ? 'bg-red-50 text-red-800 border-red-200/60' :
                          'bg-stone-100 text-stone-700 border-stone-200'
                        }`}>
                          {trade.status}
                        </span>
                      </div>

                      <p className="text-sm text-stone-500 mb-2">
                        {isOwner ? (
                          <><span className="font-semibold text-stone-700">{trade.requester_name}</span> wants to trade your plant</>
                        ) : (
                          <>You requested this from <span className="font-semibold text-stone-700">{trade.owner_name}</span></>
                        )}
                      </p>

                      <div className="flex items-center gap-4 text-xs text-stone-400">
                        <span>💬 {trade.message_count} messages</span>
                        <span>📅 {new Date(trade.created_at).toLocaleDateString()}</span>
                      </div>

                      {/* NEW: Quick Action Buttons */}
                      {isOwner && isPending && (
                        <div className="flex gap-2 mt-4 pt-4 border-t border-stone-100" onClick={(e) => e.preventDefault()}>
                          <button
                            onClick={(e) => handleQuickAction(trade.id, 'accepted', e)}
                            disabled={isProcessing}
                            className="flex-1 bg-emerald-600 text-white py-2 rounded-lg text-sm font-semibold hover:bg-emerald-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-1"
                          >
                            {isProcessing ? '...' : '✓ Accept'}
                          </button>
                          <button
                            onClick={(e) => handleQuickAction(trade.id, 'rejected', e)}
                            disabled={isProcessing}
                            className="flex-1 bg-red-600 text-white py-2 rounded-lg text-sm font-semibold hover:bg-red-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-1"
                          >
                            {isProcessing ? '...' : '✗ Reject'}
                          </button>
                        </div>
                      )}

                      {isOwner && isAccepted && (
                        <div className="mt-4 pt-4 border-t border-stone-100" onClick={(e) => e.preventDefault()}>
                          <button
                            onClick={(e) => handleQuickAction(trade.id, 'completed', e)}
                            disabled={isProcessing}
                            className="w-full bg-[#244c40] text-white py-2 rounded-lg text-sm font-semibold hover:bg-[#1a382f] transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-1"
                          >
                            {isProcessing ? 'Processing...' : '🤝 Mark as Completed'}
                          </button>
                          <p className="text-[10px] text-stone-500 text-center mt-2">
                            💡 Points are awarded automatically on completed trades.
                          </p>
                        </div>
                      )}

                      {!isOwner && isPending && (
                        <div className="mt-3 pt-3 border-t border-stone-100">
                          <p className="text-xs text-amber-700 bg-amber-50 border border-amber-200/60 px-3 py-1.5 rounded-lg">
                            ⏳ Waiting for {trade.owner_name} to respond
                          </p>
                        </div>
                      )}
                    </div>

                    {/* Arrow */}
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5 text-stone-400 flex-shrink-0">
                      <path strokeLinecap="round" strokeLinejoin="round" d="m8.25 4.5 7.5 7.5-7.5 7.5" />
                    </svg>
                  </div>
                </Link>
              );
            })}
          </div>
        )}

      </main>
    </div>
  );
}