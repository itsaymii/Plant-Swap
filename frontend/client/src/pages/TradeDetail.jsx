import { useState, useEffect, useContext, useRef } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';

export default function TradeDetail() {
  const { id } = useParams();
  const [trade, setTrade] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const { user, token, setUser } = useContext(AuthContext);
  const navigate = useNavigate();
  const messagesEndRef = useRef(null);
  const pollIntervalRef = useRef(null);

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

  // Fetch trade details once
  useEffect(() => {
    const fetchTrade = async () => {
      try {
        const response = await axios.get(`http://localhost:8000/api/trades/${id}/`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setTrade(response.data);
        setMessages(response.data.messages || []);
      } catch (err) {
        console.error('Error fetching trade:', err);
      } finally {
        setLoading(false);
      }
    };

    if (token) {
      fetchTrade();
    }
  }, [id, token]);

  // Polling for new messages every 3 seconds
  useEffect(() => {
    const fetchLatestMessages = async () => {
      try {
        const response = await axios.get(`http://localhost:8000/api/trades/${id}/`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        
        const newMessages = response.data.messages || [];
        
        // Only update if there are new messages
        if (newMessages.length !== messages.length) {
          setMessages(newMessages);
        }
      } catch (err) {
        console.error('Error polling messages:', err);
      }
    };

    // Start polling every 3 seconds
    if (token && trade) {
      pollIntervalRef.current = setInterval(fetchLatestMessages, 3000);
    }

    // Cleanup: Stop polling when component unmounts
    return () => {
      if (pollIntervalRef.current) {
        clearInterval(pollIntervalRef.current);
      }
    };
  }, [id, token, trade, messages.length]);

  // Auto-scroll to bottom when new message arrives
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim()) return;

    setSending(true);
    try {
      const response = await axios.post(
        `http://localhost:8000/api/trades/${id}/messages/`,
        { message: newMessage },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      // Add message immediately for instant feedback
      setMessages([...messages, response.data]);
      setNewMessage('');
      
      // Optional: Fetch fresh data to ensure sync
      setTimeout(async () => {
        try {
          const res = await axios.get(`http://localhost:8000/api/trades/${id}/`, {
            headers: { Authorization: `Bearer ${token}` }
          });
          setMessages(res.data.messages || []);
        } catch (err) {
          console.error('Error refreshing after send:', err);
        }
      }, 500);
      
    } catch (err) {
      console.error('Error sending message:', err);
      alert('Failed to send message');
    } finally {
      setSending(false);
    }
  };

  const handleUpdateStatus = async (newStatus) => {
    try {
      const response = await axios.put(
        `http://localhost:8000/api/trades/${id}/`,
        { status: newStatus },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setTrade(response.data);
      
      if (newStatus === 'completed') {
        alert('✅ Trade marked as completed! +50 points were awarded automatically.');
        await refreshCurrentUser();
      } else {
        alert(`Trade ${newStatus} successfully!`);
      }
    } catch (err) {
      console.error('Error updating trade:', err);
      alert(err.response?.data?.detail || 'Failed to update trade');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-stone-50 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-[#244c40]"></div>
          <p className="text-stone-500 mt-4">Loading trade...</p>
        </div>
      </div>
    );
  }

  if (!trade) {
    return (
      <div className="min-h-screen bg-stone-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-stone-900 mb-4">Trade Not Found</h2>
          <Link to="/trades" className="text-[#244c40] font-semibold hover:underline">Back to Trades</Link>
        </div>
      </div>
    );
  }

  // FIXED: Convert both to string for proper comparison
  const isOwner = String(trade.plant_owner) === String(user?.id);

  // DEBUG: Check these values in Browser Console (F12)
  console.log('=== TRADE DEBUG INFO ===');
  console.log('Trade Owner ID:', trade.plant?.owner);
  console.log('Current User ID:', user?.id);
  console.log('Is Owner?', isOwner);
  console.log('Trade Status:', trade.status);
  console.log('========================');

  return (
    <div className="min-h-screen bg-stone-50 text-stone-900 font-sans">
      
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <Link to="/trades" className="inline-flex items-center gap-2 text-sm font-medium text-stone-500 hover:text-[#244c40]">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4">
            <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5 3 12m0 0 7.5-7.5M3 12h18" />
          </svg>
          Back to Trades
        </Link>
      </div>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Trade Info Card */}
        <div className="bg-white border border-stone-200/60 rounded-2xl p-6 mb-6 shadow-sm">
          <div className="flex items-start gap-4 mb-4">
            <div className="w-24 h-24 rounded-xl bg-stone-100 overflow-hidden flex-shrink-0">
              {trade.plant_image ? (
                <img src={trade.plant_image} alt={trade.plant_name} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-4xl">🪴</div>
              )}
            </div>
            <div className="flex-1">
              <h1 className="text-2xl font-bold text-stone-950 mb-2">{trade.plant_name}</h1>
              <p className="text-sm text-stone-500 mb-2">
                {isOwner ? (
                  <>Requested by <span className="font-semibold text-stone-700">{trade.requester_name}</span></>
                ) : (
                  <>You requested this from <span className="font-semibold text-stone-700">{trade.owner_name}</span></>
                )}
              </p>
              <div className="flex items-center gap-2 flex-wrap">
                <span className={`inline-block px-3 py-1 rounded-full text-xs font-bold border ${
                  trade.status === 'pending' ? 'bg-amber-50 text-amber-800 border-amber-200/60' :
                  trade.status === 'accepted' ? 'bg-emerald-50 text-emerald-800 border-emerald-200/60' :
                  trade.status === 'rejected' ? 'bg-red-50 text-red-800 border-red-200/60' :
                  'bg-stone-100 text-stone-700 border-stone-200'
                }`}>
                  {trade.status.toUpperCase()}
                </span>
                
                {/* DEBUG BADGE - Shows who you are in this trade */}
                <span className="inline-block px-2 py-1 rounded-full text-xs bg-stone-100 text-stone-600 border border-stone-200">
                  {isOwner ? '👤 You are Owner' : '👤 You are Requester'}
                </span>
              </div>
            </div>

            {trade.offered_plant && (
              <div className="bg-stone-50 border border-stone-200 rounded-2xl p-4 mt-4">
                <h4 className="text-sm font-semibold text-stone-700 mb-3">Offered Plant</h4>
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-xl bg-stone-100 overflow-hidden">
                    {trade.offered_plant_image ? (
                      <img
                        src={trade.offered_plant_image}
                        alt={trade.offered_plant_name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-2xl">🪴</div>
                    )}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-stone-900">{trade.offered_plant_name}</p>
                    <p className="text-xs text-stone-500">Offered by {trade.requester_name}</p>
                  </div>
                </div>
              </div>
            )}

          </div>

          {/* Action Buttons (Only for owner when pending) */}
          {isOwner && trade.status === 'pending' && (
            <div className="flex gap-3 pt-4 border-t border-stone-100">
              <button
                onClick={() => handleUpdateStatus('accepted')}
                className="flex-1 bg-emerald-600 text-white py-2.5 rounded-xl font-semibold hover:bg-emerald-700 transition-all shadow-sm"
              >
                ✓ Accept Trade
              </button>
              <button
                onClick={() => handleUpdateStatus('rejected')}
                className="flex-1 bg-red-600 text-white py-2.5 rounded-xl font-semibold hover:bg-red-700 transition-all shadow-sm"
              >
                ✗ Reject Trade
              </button>
            </div>
          )}

          {/* Info message for requester when pending */}
          {!isOwner && trade.status === 'pending' && (
            <div className="bg-amber-50 border border-amber-200/60 rounded-xl p-4 mt-4">
              <p className="text-amber-800 text-sm font-medium">
                ⏳ Waiting for {trade.owner_name} to accept your trade request.
              </p>
              <p className="text-amber-600 text-xs mt-1">
                You can message them below to coordinate.
              </p>
            </div>
          )}

          {/* Completed Button for Owner */}
          {isOwner && trade.status === 'accepted' && (
            <button
              onClick={() => handleUpdateStatus('completed')}
              className="w-full bg-[#244c40] text-white py-2.5 rounded-xl font-semibold hover:bg-[#1a382f] transition-all shadow-sm mt-4"
            >
              🤝 Mark as Completed
            </button>
          )}

          {trade.status === 'accepted' && !isOwner && (
            <div className="bg-emerald-50 border border-emerald-200/60 rounded-xl p-4 mt-4">
              <p className="text-emerald-800 text-sm font-medium">
                ✓ Trade accepted! Coordinate with the owner below to complete the exchange.
              </p>
            </div>
          )}
        </div>

        {/* Messages Section */}
        <div className="bg-white border border-stone-200/60 rounded-2xl overflow-hidden shadow-sm">
          <div className="p-4 border-b border-stone-100 bg-stone-50/50">
            <h2 className="font-bold text-stone-900 flex items-center gap-2">
               Trade Messages
              <span className="text-xs font-normal text-stone-500">({messages.length})</span>
              <span className="ml-auto text-xs text-stone-400 flex items-center gap-1">
                <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></span>
                Live
              </span>
            </h2>
          </div>

          {/* Messages List */}
          <div className="h-[400px] overflow-y-auto p-4 space-y-4 bg-stone-50/30">
            {messages.length === 0 ? (
              <div className="text-center py-12">
                <div className="text-4xl mb-2">💬</div>
                <p className="text-stone-400 text-sm">No messages yet. Start the conversation!</p>
              </div>
            ) : (
              messages.map(msg => {
                const isCurrentUser = String(msg.sender) === String(user?.id);
                
                return (
                  <div
                    key={msg.id}
                    className={`flex ${isCurrentUser ? 'justify-end' : 'justify-start'}`}
                  >
                    <div className={`max-w-[80%] lg:max-w-md px-4 py-2.5 rounded-2xl shadow-sm ${
                      isCurrentUser
                        ? 'bg-[#244c40] text-white rounded-br-none'
                        : 'bg-white text-stone-900 border border-stone-200 rounded-bl-none'
                    }`}>
                      {!isCurrentUser && (
                        <p className="text-xs font-semibold mb-1 opacity-75">
                          {msg.sender_name || 'User'}
                        </p>
                      )}
                      <p className="text-sm leading-relaxed">{msg.message}</p>
                      <p className={`text-[10px] mt-1 text-right ${
                        isCurrentUser ? 'text-white/60' : 'text-stone-400'
                      }`}>
                        {new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </p>
                    </div>
                  </div>
                );
              })
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Message Input */}
          {trade.status !== 'rejected' && trade.status !== 'completed' ? (
            <form onSubmit={handleSendMessage} className="p-4 border-t border-stone-100 bg-white">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newMessage}
                  onChange={e => setNewMessage(e.target.value)}
                  placeholder="Type a message..."
                  className="flex-1 px-4 py-2.5 bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#244c40]/20 focus:border-[#244c40] text-sm"
                  disabled={sending}
                />
                <button
                  type="submit"
                  disabled={sending || !newMessage.trim()}
                  className="bg-[#244c40] text-white px-5 py-2.5 rounded-xl font-semibold hover:bg-[#1a382f] disabled:opacity-50 disabled:cursor-not-allowed transition-all text-sm"
                >
                  {sending ? '...' : 'Send'}
                </button>
              </div>
            </form>
          ) : (
            <div className="p-4 border-t border-stone-100 bg-stone-100 text-center">
              <p className="text-stone-500 text-sm">
                {trade.status === 'rejected' ? '❌ This trade was rejected.' : '✅ This trade is completed.'}
              </p>
            </div>
          )}
        </div>

      </main>
    </div>
  );
}