import { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { getSubscriptionAnalytics, getAdminCommissions } from '../services/subscriptionService';

export default function AdminAnalytics() {
  const { token } = useContext(AuthContext);
  const [subscriptionData, setSubscriptionData] = useState(null);
  const [commissionData, setCommissionData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        if (!token) {
          setError('Please login as admin');
          return;
        }

        const [subData, commData] = await Promise.all([
          getSubscriptionAnalytics(token),
          getAdminCommissions(token)
        ]);

        setSubscriptionData(subData);
        setCommissionData(commData);
      } catch (err) {
        setError('Access denied or failed to load analytics');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [token]);

  if (loading) {
    return (
      <div className="min-h-screen bg-stone-50 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-10 w-10 border-2 border-stone-200 border-b-[#244c40]"></div>
          <p className="text-stone-400 font-mono text-xs tracking-wider uppercase mt-4">Loading Analytics...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-stone-50 flex items-center justify-center">
        <div className="text-center bg-red-50 border border-red-200 rounded-xl p-8 max-w-sm">
          <p className="text-red-800 font-semibold">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-stone-50 text-stone-900 font-sans">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
        <h1 className="text-2xl font-bold text-stone-900">Admin Analytics 📊</h1>
        <a href="/admin/dashboard" className="text-sm text-stone-600 hover:text-stone-900">Back</a>
      </div>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Top Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          <div className="bg-gradient-to-br from-emerald-500 to-emerald-600 text-white p-8 rounded-2xl shadow-lg">
            <p className="text-emerald-100 text-sm font-semibold uppercase tracking-widest mb-2">Monthly Revenue</p>
            <p className="text-4xl font-bold">₱{subscriptionData?.stats?.total_monthly_revenue?.toFixed(2)}</p>
          </div>
          <div className="bg-gradient-to-br from-blue-500 to-blue-600 text-white p-8 rounded-2xl shadow-lg">
            <p className="text-blue-100 text-sm font-semibold uppercase tracking-widest mb-2">Active Subscribers</p>
            <p className="text-4xl font-bold">{subscriptionData?.stats?.total_subscribers}</p>
          </div>
          <div className="bg-gradient-to-br from-amber-500 to-amber-600 text-white p-8 rounded-2xl shadow-lg">
            <p className="text-amber-100 text-sm font-semibold uppercase tracking-widest mb-2">Total Commissions</p>
            <p className="text-4xl font-bold">₱{commissionData?.stats?.total_commission?.toFixed(2)}</p>
          </div>
        </div>

        {/* Subscription Breakdown */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
          {/* By Tier */}
          <div className="bg-white border border-stone-200 rounded-2xl p-8">
            <h3 className="text-xl font-bold mb-6 text-stone-900">Subscribers by Tier</h3>
            <div className="space-y-4">
              {Object.entries(subscriptionData?.stats?.tier_breakdown || {}).map(([tierName, tierData]) => (
                <div key={tierName} className="border border-stone-200 rounded-lg p-4">
                  <div className="flex justify-between mb-2">
                    <span className="font-semibold text-stone-900">{tierName}</span>
                    <span className="font-bold text-[#244c40]">{tierData.active_users} users</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-stone-600">Revenue: ₱{tierData.monthly_revenue.toFixed(2)}</span>
                    <span className="text-stone-600">Commission: {(tierData.commission_rate * 100).toFixed(0)}%</span>
                  </div>
                  <div className="mt-2 w-full bg-stone-200 rounded-full h-2">
                    <div 
                      className="bg-[#244c40] h-2 rounded-full"
                      style={{ width: `${(tierData.active_users / subscriptionData.stats.total_subscribers) * 100}%` }}
                    ></div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Commission Breakdown */}
          <div className="bg-white border border-stone-200 rounded-2xl p-8">
            <h3 className="text-xl font-bold mb-6 text-stone-900">Commission Breakdown</h3>
            <div className="space-y-4">
              <div className="border border-stone-200 rounded-lg p-4">
                <div className="flex justify-between mb-2">
                  <span className="font-semibold text-stone-900">Trade Commissions</span>
                  <span className="font-bold text-emerald-600">₱{commissionData?.stats?.trade_commission?.toFixed(2)}</span>
                </div>
                <p className="text-sm text-stone-600">Peer-to-peer transaction commissions</p>
              </div>
              <div className="border border-stone-200 rounded-lg p-4">
                <div className="flex justify-between mb-2">
                  <span className="font-semibold text-stone-900">Sale Commissions</span>
                  <span className="font-bold text-blue-600">₱{commissionData?.stats?.sale_commission?.toFixed(2)}</span>
                </div>
                <p className="text-sm text-stone-600">Direct sales commissions</p>
              </div>
              <div className="border border-stone-200 rounded-lg p-4 bg-stone-50">
                <div className="flex justify-between mb-2">
                  <span className="font-semibold text-stone-900">Total Transactions</span>
                  <span className="font-bold text-stone-900">{commissionData?.stats?.total_transactions}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Recent Subscription Changes */}
        <div className="bg-white border border-stone-200 rounded-2xl p-8">
          <h3 className="text-xl font-bold mb-6 text-stone-900">Recent Subscription Changes</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-stone-200">
                  <th className="text-left px-4 py-3 font-bold text-stone-600 uppercase tracking-widest text-xs">User</th>
                  <th className="text-left px-4 py-3 font-bold text-stone-600 uppercase tracking-widest text-xs">Action</th>
                  <th className="text-left px-4 py-3 font-bold text-stone-600 uppercase tracking-widest text-xs">From</th>
                  <th className="text-left px-4 py-3 font-bold text-stone-600 uppercase tracking-widest text-xs">To</th>
                  <th className="text-left px-4 py-3 font-bold text-stone-600 uppercase tracking-widest text-xs">Details</th>
                  <th className="text-left px-4 py-3 font-bold text-stone-600 uppercase tracking-widest text-xs">Date</th>
                </tr>
              </thead>
              <tbody>
                {subscriptionData?.recent_changes?.map((log, idx) => (
                  <tr key={idx} className="border-b border-stone-100 hover:bg-stone-50">
                    <td className="px-4 py-3 font-semibold">{log.username || 'N/A'}</td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-1 rounded text-xs font-bold uppercase ${
                        log.action === 'upgrade' ? 'bg-emerald-100 text-emerald-800' :
                        log.action === 'downgrade' ? 'bg-orange-100 text-orange-800' :
                        'bg-blue-100 text-blue-800'
                      }`}>
                        {log.action}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-stone-600">{log.previous_tier_name || 'None'}</td>
                    <td className="px-4 py-3 text-stone-600">{log.new_tier_name || 'None'}</td>
                    <td className="px-4 py-3 text-xs text-stone-500">{log.details}</td>
                    <td className="px-4 py-3 text-xs text-stone-500">
                      {new Date(log.created_at).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  );
}
