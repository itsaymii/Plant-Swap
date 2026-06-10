import { useState, useEffect } from 'react';
import { getLeaderboard } from '../services/subscriptionService';

export default function Leaderboard() {
  const [leaderboard, setLeaderboard] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchLeaderboard = async () => {
      try {
        const data = await getLeaderboard(50);
        setLeaderboard(data.leaderboard);
      } catch (err) {
        console.error('Error fetching leaderboard:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchLeaderboard();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-stone-50 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-10 w-10 border-2 border-stone-200 border-b-[#244c40]"></div>
          <p className="text-stone-400 font-mono text-xs tracking-wider uppercase mt-4">Loading Rankings...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-stone-50 text-stone-900 font-sans">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
        <h1 className="text-2xl font-bold text-stone-900">Leaderboard 🏆</h1>
        <a href="/dashboard" className="text-sm text-stone-600 hover:text-stone-900">Back</a>
      </div>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Top 3 Podium */}
        <div className="grid grid-cols-3 gap-4 mb-12">
          {leaderboard.slice(0, 3).map((user, idx) => (
            <div key={user.id} className={`text-center p-6 rounded-xl border-2 ${
              idx === 0 ? 'bg-amber-50 border-amber-200 scale-105' :
              idx === 1 ? 'bg-slate-50 border-slate-200' :
              'bg-orange-50 border-orange-200'
            }`}>
              <div className={`text-5xl mb-3 ${
                idx === 0 ? '🥇' : idx === 1 ? '🥈' : '🥉'
              }`}></div>
              <h3 className="text-lg font-bold text-stone-900">{user.username}</h3>
              <p className="text-sm text-stone-600 mb-3">{user.level}</p>
              <div className="space-y-2">
                <div className="text-2xl font-bold text-[#244c40]">{user.points} pts</div>
                <div className="text-sm text-stone-600">{user.completed_trades} trades</div>
              </div>
            </div>
          ))}
        </div>

        {/* Full Leaderboard Table */}
        <div className="bg-white rounded-2xl border border-stone-200 overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-stone-200 bg-stone-50">
                  <th className="px-6 py-4 text-left text-xs font-bold uppercase tracking-widest text-stone-600">Rank</th>
                  <th className="px-6 py-4 text-left text-xs font-bold uppercase tracking-widest text-stone-600">Player</th>
                  <th className="px-6 py-4 text-left text-xs font-bold uppercase tracking-widest text-stone-600">Level</th>
                  <th className="px-6 py-4 text-right text-xs font-bold uppercase tracking-widest text-stone-600">Points</th>
                  <th className="px-6 py-4 text-right text-xs font-bold uppercase tracking-widest text-stone-600">Trades</th>
                </tr>
              </thead>
              <tbody>
                {leaderboard.map((user, idx) => (
                  <tr key={user.id} className="border-b border-stone-100 hover:bg-stone-50 transition-colors">
                    <td className="px-6 py-4">
                      <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-[#244c40] text-white font-bold text-sm">
                        {user.rank}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="font-semibold text-stone-900">{user.username}</div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-sm text-stone-600">{user.level}</span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <span className="font-bold text-[#244c40]">{user.points}</span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <span className="bg-emerald-100 text-emerald-800 px-3 py-1 rounded-full text-sm font-semibold">
                        {user.completed_trades}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Stats Summary */}
        <div className="mt-12 grid grid-cols-3 gap-6">
          <div className="bg-white border border-stone-200 p-6 rounded-xl">
            <p className="text-xs uppercase tracking-widest font-bold text-stone-500 mb-2">Total Players</p>
            <p className="text-3xl font-bold text-stone-900">{leaderboard.length}</p>
          </div>
          <div className="bg-white border border-stone-200 p-6 rounded-xl">
            <p className="text-xs uppercase tracking-widest font-bold text-stone-500 mb-2">Top Points</p>
            <p className="text-3xl font-bold text-[#244c40]">{leaderboard[0]?.points || 0}</p>
          </div>
          <div className="bg-white border border-stone-200 p-6 rounded-xl">
            <p className="text-xs uppercase tracking-widest font-bold text-stone-500 mb-2">Avg Trades</p>
            <p className="text-3xl font-bold text-emerald-600">
              {leaderboard.length > 0 
                ? (leaderboard.reduce((sum, u) => sum + u.completed_trades, 0) / leaderboard.length).toFixed(1)
                : 0}
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
