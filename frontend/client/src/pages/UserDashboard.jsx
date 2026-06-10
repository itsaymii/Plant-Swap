import { useState, useEffect, useContext } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';

export default function UserDashboard() {
  const [userData, setUserData] = useState(null);
  const [cashouts, setCashouts] = useState([]);
  const [loading, setLoading] = useState(true);
  const { token } = useContext(AuthContext);

  useEffect(() => {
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

        setUserData(userRes.data);
        setCashouts(cashoutsRes.data.slice(0, 5));
      } catch (err) {
        console.error('Error fetching dashboard data:', err);
      } finally {
        setLoading(false);
      }
    };

    if (token) fetchData();
  }, [token]);

  if (loading) {
    return (
      <div className="min-h-screen bg-stone-50 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-[#244c40]"></div>
          <p className="text-stone-500 mt-4">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-stone-50 text-stone-900 font-sans">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-xs uppercase tracking-widest text-emerald-700 font-semibold">Welcome back</p>
            <h1 className="text-3xl font-bold text-stone-950 mt-2">Hello, {userData?.username || 'Plant Lover'}.</h1>
            <p className="text-stone-500 mt-2 max-w-2xl">Track your points, submit cashout requests, and continue growing your PlantSwap rewards.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link to="/rewards" className="rounded-xl bg-[#244c40] px-5 py-3 text-white text-sm font-semibold hover:bg-[#1a382f] transition">
              Request Cashout
            </Link>
            <Link to="/marketplace" className="rounded-xl border border-stone-200 bg-white px-5 py-3 text-sm font-semibold text-stone-700 hover:bg-stone-50 transition">
              Browse Marketplace
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-[2fr_1fr] gap-6 mt-8">
          <div className="space-y-6">
            <div className="bg-white border border-stone-200/60 rounded-3xl p-6 shadow-sm">
              <div className="flex items-center justify-between gap-3 mb-4">
                <div>
                  <h2 className="text-lg font-semibold text-stone-900">Points Balance</h2>
                  <p className="text-sm text-stone-500">Earned from listings, completed trades, and sales.</p>
                </div>
                <span className="inline-flex items-center rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800 border border-emerald-100">
                  Level {userData?.level || '1'}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
                <div className="rounded-2xl bg-stone-50 p-4">
                  <p className="text-xs uppercase tracking-widest text-stone-500">Total Points</p>
                  <p className="text-3xl font-bold text-stone-950 mt-3">{userData?.points || 0}</p>
                </div>
                <div className="rounded-2xl bg-stone-50 p-4">
                  <p className="text-xs uppercase tracking-widest text-stone-500">Cash Value</p>
                  <p className="text-3xl font-bold text-[#244c40] mt-3">₱{((userData?.points || 0) / 100).toFixed(2)}</p>
                </div>
                <div className="rounded-2xl bg-stone-50 p-4">
                  <p className="text-xs uppercase tracking-widest text-stone-500">Available Requests</p>
                  <p className="text-3xl font-bold text-stone-950 mt-3">{cashouts.length}</p>
                </div>
              </div>
            </div>

            <div className="bg-white border border-stone-200/60 rounded-3xl p-6 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h2 className="text-lg font-semibold text-stone-900">Quick Actions</h2>
                  <p className="text-sm text-stone-500">Move fast with your PlantSwap workflow.</p>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Link to="/marketplace" className="block rounded-2xl border border-stone-200 p-4 hover:border-stone-300 hover:bg-stone-50 transition">
                  <p className="text-sm font-semibold text-stone-900">Browse Marketplace</p>
                  <p className="text-xs text-stone-500 mt-2">Find more plants to trade or buy.</p>
                </Link>
                <Link to="/trades" className="block rounded-2xl border border-stone-200 p-4 hover:border-stone-300 hover:bg-stone-50 transition">
                  <p className="text-sm font-semibold text-stone-900">Review Trades</p>
                  <p className="text-xs text-stone-500 mt-2">Manage your trade requests.</p>
                </Link>
                <Link to="/rewards" className="block rounded-2xl border border-stone-200 p-4 hover:border-stone-300 hover:bg-stone-50 transition">
                  <p className="text-sm font-semibold text-stone-900">Cashout Rewards</p>
                  <p className="text-xs text-stone-500 mt-2">Submit or track cashout requests.</p>
                </Link>
                <Link to="/leaderboard" className="block rounded-2xl border border-stone-200 p-4 hover:border-stone-300 hover:bg-stone-50 transition">
                  <p className="text-sm font-semibold text-stone-900">Leaderboard</p>
                  <p className="text-xs text-stone-500 mt-2">See top point leaders.</p>
                </Link>
              </div>
            </div>
          </div>

          <aside className="space-y-6">
            <div className="bg-white border border-stone-200/60 rounded-3xl p-6 shadow-sm">
              <h2 className="text-lg font-semibold text-stone-900 mb-4">Recent Cashout Requests</h2>
              {cashouts.length === 0 ? (
                <p className="text-sm text-stone-500">No recent requests yet. Submit one on the Rewards page.</p>
              ) : (
                <div className="space-y-3">
                  {cashouts.map((cashout) => (
                    <div key={cashout.id} className="rounded-2xl bg-stone-50 p-4 border border-stone-100">
                      <p className="font-semibold text-stone-900">₱{parseFloat(cashout.cash_value).toFixed(2)}</p>
                      <p className="text-xs text-stone-500">{cashout.points_amount} points • {cashout.status}</p>
                      <p className="text-[10px] text-stone-400 mt-1">{new Date(cashout.created_at).toLocaleDateString()}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
