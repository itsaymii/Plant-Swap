import { useState, useEffect, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';

export default function Rewards() {
  const [points, setPoints] = useState(0);
  const [gcashNumber, setGcashNumber] = useState('');
  const [pointsAmount, setPointsAmount] = useState(500);
  const [cashouts, setCashouts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const { user, token, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const fetchData = async () => {
    try {
      const [userRes, cashoutsRes] = await Promise.all([
        axios.get('http://localhost:8000/api/auth/user/', {
          headers: { Authorization: `Bearer ${token}` }
        }),
        axios.get('http://localhost:8000/api/cashouts/', {
          headers: { Authorization: `Bearer ${token}` }
        })
      ]);
      setPoints(userRes.data.points);
      setGcashNumber(userRes.data.gcash_number || '');
      setCashouts(cashoutsRes.data);
    } catch (err) {
      console.error('Error fetching data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) fetchData();
  }, [token]);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const handleCashout = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setSubmitting(true);

    try {
      await axios.post(
        'http://localhost:8000/api/cashouts/',
        {
          points_amount: parseInt(pointsAmount),
          gcash_number: gcashNumber
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      setSuccess(`✅ Cashout request submitted! ₱${(pointsAmount / 100).toFixed(2)} will be sent to ${gcashNumber} once approved.`);
      setPointsAmount(500);
      await fetchData();
    } catch (err) {
      console.error('Cashout error:', err);
      const errorMsg = err.response?.data?.points_amount?.[0] || 
                      err.response?.data?.gcash_number?.[0] ||
                      err.response?.data?.detail || 
                      'Failed to submit cashout request';
      setError(errorMsg);
    } finally {
      setSubmitting(false);
    }
  };

  const cashValue = (pointsAmount / 100).toFixed(2);
  const canCashout = points >= 500 && pointsAmount <= points && pointsAmount >= 500;

  if (loading) {
    return (
      <div className="min-h-screen bg-stone-50 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-[#244c40]"></div>
          <p className="text-stone-500 mt-4">Loading rewards...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-stone-50 text-stone-900 font-sans">
      
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <Link to="/dashboard" className="inline-flex items-center gap-2 text-sm font-medium text-stone-500 hover:text-[#244c40]">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4">
            <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5 3 12m0 0 7.5-7.5M3 12h18" />
          </svg>
          Back to Dashboard
        </Link>

        <div className="flex items-center gap-4">
          {/* <div className="bg-amber-50 text-amber-800 px-3 py-1.5 rounded-full text-xs font-bold border border-amber-200/60">
            ⭐ {points} Points
          </div> */}
          {/* <button onClick={handleLogout} className="text-sm font-medium text-stone-400 hover:text-red-600">
            Logout
          </button> */}
        </div>
      </div>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        
        {/* Page Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-stone-950 tracking-tight">Rewards Center 💸</h1>
          <p className="text-stone-500 text-sm mt-1">Convert your points into real GCash rewards.</p>
        </div>

        {/* Conversion Info Card */}
        <div className="bg-gradient-to-br from-emerald-50 to-white border border-emerald-200/60 rounded-2xl p-6 mb-6">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-xl bg-white border border-emerald-200 flex items-center justify-center text-3xl shadow-sm">
              💰
            </div>
            <div>
              <h3 className="font-bold text-stone-900 text-lg">Conversion Rate</h3>
              <p className="text-sm text-stone-600">
                <span className="font-bold text-[#244c40]">100 points = ₱1.00</span> via GCash
              </p>
              <p className="text-xs text-stone-500 mt-1">
                Minimum cashout: 500 points (₱5.00)
              </p>
            </div>
          </div>
        </div>

        {/* Cashout Form */}
        <div className="bg-white border border-stone-200/60 rounded-2xl p-6 mb-6 shadow-sm">
          <h2 className="font-bold text-stone-900 text-lg mb-4">Request Cashout</h2>

          {error && (
            <div className="bg-red-50 border-l-4 border-red-500 p-3 rounded-r-md mb-4">
              <p className="text-red-700 text-sm font-medium">{error}</p>
            </div>
          )}

          {success && (
            <div className="bg-emerald-50 border-l-4 border-emerald-500 p-3 rounded-r-md mb-4">
              <p className="text-emerald-700 text-sm font-medium">{success}</p>
            </div>
          )}

          <form onSubmit={handleCashout} className="space-y-5">
            {/* Current Points Display */}
            <div className="bg-stone-50 border border-stone-200 rounded-xl p-4">
              <p className="text-xs text-stone-500 mb-1">Available Points</p>
              <p className="text-2xl font-bold text-stone-900">{points.toLocaleString()}</p>
              <p className="text-xs text-stone-500 mt-1">≈ ₱{(points / 100).toFixed(2)} cash value</p>
            </div>

            {/* Points Amount Input */}
            <div>
              <label className="block text-sm font-medium text-stone-700 mb-2">
                Points to Cashout
              </label>
              <input 
                type="number" 
                min="500"
                max={points}
                step="100"
                value={pointsAmount}
                onChange={e => setPointsAmount(parseInt(e.target.value) || 0)}
                className="w-full p-3 bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#244c40]/20 focus:border-[#244c40] text-stone-900"
                required
              />
              <div className="flex gap-2 mt-2">
                {[500, 1000, 2000, 5000].map(amount => (
                  <button
                    key={amount}
                    type="button"
                    onClick={() => setPointsAmount(amount)}
                    disabled={amount > points}
                    className="flex-1 py-1.5 text-xs font-semibold rounded-lg border border-stone-200 bg-white hover:bg-stone-50 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                  >
                    {amount}
                  </button>
                ))}
              </div>
            </div>

            {/* Cash Value Preview */}
            <div className="bg-emerald-50 border border-emerald-200/60 rounded-xl p-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-emerald-800 font-medium">You'll receive:</span>
                <span className="text-2xl font-bold text-emerald-900">₱{cashValue}</span>
              </div>
            </div>

            {/* GCash Number */}
            <div>
              <label className="block text-sm font-medium text-stone-700 mb-2">
                GCash Number
              </label>
              <input 
                type="text" 
                placeholder="09XX-XXX-XXXX"
                value={gcashNumber}
                onChange={e => setGcashNumber(e.target.value)}
                className="w-full p-3 bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#244c40]/20 focus:border-[#244c40] text-stone-900"
                required
              />
              <p className="text-xs text-stone-500 mt-1">
                 Make sure this is your verified GCash number
              </p>
            </div>

            {/* Submit Button */}
            <button 
              type="submit" 
              disabled={!canCashout || submitting}
              className="w-full bg-[#244c40] text-white py-3.5 rounded-xl font-semibold hover:bg-[#1a382f] disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-md"
            >
              {submitting ? 'Processing...' : `Cash Out ₱${cashValue}`}
            </button>

            {!canCashout && points < 500 && (
              <p className="text-center text-xs text-stone-500">
                You need at least 500 points to cash out. Keep trading! 🌱
              </p>
            )}
          </form>
        </div>

        {/* Cashout History */}
        <div className="bg-white border border-stone-200/60 rounded-2xl p-6 shadow-sm">
          <h2 className="font-bold text-stone-900 text-lg mb-4">Cashout History</h2>

          {cashouts.length === 0 ? (
            <div className="text-center py-8">
              <div className="text-4xl mb-2"></div>
              <p className="text-stone-500 text-sm">No cashout requests yet</p>
            </div>
          ) : (
            <div className="space-y-3">
              {cashouts.map(cashout => (
                <div key={cashout.id} className="flex items-center gap-3 p-3 bg-stone-50 rounded-xl">
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center text-xl ${
                    cashout.status === 'approved' ? 'bg-emerald-100' :
                    cashout.status === 'rejected' ? 'bg-red-100' :
                    'bg-amber-100'
                  }`}>
                    {cashout.status === 'approved' ? '✅' : 
                     cashout.status === 'rejected' ? '❌' : '⏳'}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-stone-900 text-sm">
                      ₱{parseFloat(cashout.cash_value).toFixed(2)}
                    </p>
                    <p className="text-xs text-stone-500">
                      {cashout.points_amount} points • {cashout.gcash_number}
                    </p>
                    <p className="text-xs text-stone-400">
                      {new Date(cashout.created_at).toLocaleDateString()}
                    </p>
                  </div>
                  <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${
                    cashout.status === 'approved' ? 'bg-emerald-50 text-emerald-800' :
                    cashout.status === 'rejected' ? 'bg-red-50 text-red-800' :
                    'bg-amber-50 text-amber-800'
                  }`}>
                    {cashout.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

      </main>
    </div>
  );
}