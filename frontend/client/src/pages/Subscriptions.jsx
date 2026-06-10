import { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { getSubscriptionTiers, getUserSubscription, subscribeTier, claimBonusPoints } from '../services/subscriptionService';

export default function Subscriptions() {
  const { user, token } = useContext(AuthContext);
  const [tiers, setTiers] = useState([]);
  const [currentSubscription, setCurrentSubscription] = useState(null);
  const [loading, setLoading] = useState(true);
  const [subscribing, setSubscribing] = useState(false);
  const [message, setMessage] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const tiersData = await getSubscriptionTiers();
        setTiers(tiersData);

        if (token) {
          const subData = await getUserSubscription(token);
          setCurrentSubscription(subData);
        }
      } catch (err) {
        console.error('Error fetching subscription data:', err);
        setMessage({ type: 'error', text: 'Failed to load subscription data' });
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [token]);

  const handleSubscribe = async (tierId) => {
    if (!token) {
      setMessage({ type: 'error', text: 'Please login to subscribe' });
      return;
    }

    setSubscribing(true);
    try {
      const result = await subscribeTier(tierId, token);
      setMessage({ type: 'success', text: result.message });
      setCurrentSubscription(result.subscription);
    } catch (err) {
      setMessage({ type: 'error', text: 'Failed to subscribe. Please try again.' });
    } finally {
      setSubscribing(false);
    }
  };

  const handleClaimBonus = async () => {
    if (!token) return;

    try {
      const result = await claimBonusPoints(token);
      setMessage({ type: 'success', text: result.message });
      setCurrentSubscription(prev => ({
        ...prev,
        bonus_points_claimed_this_month: true
      }));
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.detail || 'Failed to claim bonus' });
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-stone-50 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-10 w-10 border-2 border-stone-200 border-b-[#244c40]"></div>
          <p className="text-stone-400 font-mono text-xs tracking-wider uppercase mt-4">Loading Subscription Plans...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-stone-50 text-stone-900 font-sans">
      <div className="bg-white/80 backdrop-blur-md border-b border-stone-100">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <h1 className="text-2xl font-bold text-stone-900">PlantSwap Pro</h1>
          <a href="/dashboard" className="text-sm text-stone-600 hover:text-stone-900">Back</a>
        </div>
      </div>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Message Alert */}
        {message && (
          <div className={`mb-6 p-4 rounded-lg border ${message.type === 'success' 
            ? 'bg-emerald-50 border-emerald-200 text-emerald-800' 
            : 'bg-red-50 border-red-200 text-red-800'}`}>
            {message.text}
          </div>
        )}

        {/* Current Subscription Card */}
        {currentSubscription && (
          <div className="mb-12 bg-gradient-to-br from-[#244c40] to-[#1a382f] text-white p-8 rounded-2xl shadow-lg">
            <div className="flex justify-between items-start mb-6">
              <div>
                <p className="text-emerald-200 text-sm font-semibold uppercase tracking-widest mb-1">Current Plan</p>
                <h2 className="text-3xl font-bold">{currentSubscription.tier_details?.name || 'Free'}</h2>
              </div>
              {currentSubscription.is_active && (
                <span className="bg-emerald-500 text-white px-4 py-2 rounded-full text-xs font-bold uppercase">Active</span>
              )}
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              <div>
                <p className="text-emerald-200 text-xs uppercase tracking-widest font-semibold mb-2">Monthly Fee</p>
                <p className="text-2xl font-bold">₱{currentSubscription.tier_details?.price || '0'}</p>
              </div>
              <div>
                <p className="text-emerald-200 text-xs uppercase tracking-widest font-semibold mb-2">Commission Rate</p>
                <p className="text-2xl font-bold">{(currentSubscription.tier_details?.commission_rate * 100).toFixed(0)}%</p>
              </div>
              <div>
                <p className="text-emerald-200 text-xs uppercase tracking-widest font-semibold mb-2">Bonus Points</p>
                <p className="text-2xl font-bold">+{currentSubscription.tier_details?.monthly_bonus_points}</p>
              </div>
              <div>
                <p className="text-emerald-200 text-xs uppercase tracking-widest font-semibold mb-2">Featured/Month</p>
                <p className="text-2xl font-bold">{currentSubscription.tier_details?.featured_listings_per_month}</p>
              </div>
            </div>

            {/* Claim Bonus Button */}
            {currentSubscription.tier_details?.monthly_bonus_points > 0 && (
              <button
                onClick={handleClaimBonus}
                disabled={currentSubscription.bonus_points_claimed_this_month}
                className={`mt-6 px-6 py-3 rounded-lg font-bold text-sm uppercase tracking-widest transition-all ${
                  currentSubscription.bonus_points_claimed_this_month
                    ? 'bg-stone-700 text-stone-400 cursor-not-allowed'
                    : 'bg-emerald-500 text-white hover:bg-emerald-600'
                }`}
              >
                {currentSubscription.bonus_points_claimed_this_month 
                  ? 'Bonus Already Claimed This Month' 
                  : `Claim +${currentSubscription.tier_details?.monthly_bonus_points} Points`}
              </button>
            )}
          </div>
        )}

        {/* Upgrade/Downgrade Section */}
        <div>
          <h3 className="text-2xl font-bold mb-8 text-stone-900">Choose Your Plan</h3>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {tiers.map((tier) => (
              <div
                key={tier.id}
                className={`rounded-2xl border-2 transition-all ${
                  currentSubscription?.tier?.id === tier.id
                    ? 'border-[#244c40] bg-[#244c40]/5 shadow-lg'
                    : 'border-stone-200 bg-white hover:border-[#244c40] hover:shadow-md'
                }`}
              >
                <div className="p-6">
                  {/* Tier Badge */}
                  {tier.badge_emoji && (
                    <div className="text-4xl mb-2">{tier.badge_emoji}</div>
                  )}

                  <h4 className="text-xl font-bold text-stone-900 mb-1">{tier.name}</h4>
                  <p className="text-3xl font-bold text-[#244c40] mb-6">₱{tier.price}</p>

                  {/* Features List */}
                  <ul className="space-y-3 mb-6 text-sm">
                    <li className="flex items-center gap-2">
                      <span className="text-emerald-600 font-bold">✓</span>
                      <span className="text-stone-700">{(tier.commission_rate * 100).toFixed(0)}% Commission</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <span className="text-emerald-600 font-bold">✓</span>
                      <span className="text-stone-700">+{tier.monthly_bonus_points} Bonus Points</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <span className="text-emerald-600 font-bold">✓</span>
                      <span className="text-stone-700">{tier.active_listings} Active Listings</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <span className={tier.featured_listings_per_month > 0 ? "text-emerald-600 font-bold" : "text-stone-300"}>
                        {tier.featured_listings_per_month > 0 ? '✓' : '✗'}
                      </span>
                      <span className={tier.featured_listings_per_month > 0 ? "text-stone-700" : "text-stone-400"}>
                        Featured Listings
                      </span>
                    </li>
                    <li className="flex items-center gap-2">
                      <span className={tier.has_advanced_analytics ? "text-emerald-600 font-bold" : "text-stone-300"}>
                        {tier.has_advanced_analytics ? '✓' : '✗'}
                      </span>
                      <span className={tier.has_advanced_analytics ? "text-stone-700" : "text-stone-400"}>
                        Advanced Analytics
                      </span>
                    </li>
                    <li className="flex items-center gap-2">
                      <span className={tier.trade_insurance_limit > 0 ? "text-emerald-600 font-bold" : "text-stone-300"}>
                        {tier.trade_insurance_limit > 0 ? '✓' : '✗'}
                      </span>
                      <span className={tier.trade_insurance_limit > 0 ? "text-stone-700" : "text-stone-400"}>
                        Insurance: ₱{tier.trade_insurance_limit}
                      </span>
                    </li>
                  </ul>

                  {/* Button */}
                  {tier.tier === 'free' ? (
                    <button
                      disabled
                      className="w-full py-3 bg-stone-200 text-stone-500 rounded-lg font-bold text-sm uppercase tracking-widest cursor-not-allowed"
                    >
                      Current Plan
                    </button>
                  ) : currentSubscription?.tier?.id === tier.id ? (
                    <button
                      disabled
                      className="w-full py-3 bg-emerald-100 text-emerald-800 rounded-lg font-bold text-sm uppercase tracking-widest cursor-not-allowed"
                    >
                      Current Plan
                    </button>
                  ) : (
                    <button
                      onClick={() => handleSubscribe(tier.id)}
                      disabled={subscribing}
                      className="w-full py-3 bg-[#244c40] text-white rounded-lg font-bold text-sm uppercase tracking-widest hover:bg-[#1a382f] transition-all disabled:opacity-50"
                    >
                      {subscribing ? 'Subscribing...' : 'Subscribe Now'}
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Pricing Details */}
        <div className="mt-16 bg-white border border-stone-200 rounded-2xl p-8">
          <h3 className="text-xl font-bold mb-6 text-stone-900">How It Works</h3>
          <div className="grid md:grid-cols-3 gap-8">
            <div>
              <div className="w-10 h-10 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold mb-4">1</div>
              <h4 className="font-bold mb-2 text-stone-900">Choose Your Plan</h4>
              <p className="text-sm text-stone-600">Select a subscription tier that matches your trading volume.</p>
            </div>
            <div>
              <div className="w-10 h-10 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold mb-4">2</div>
              <h4 className="font-bold mb-2 text-stone-900">Lower Commissions</h4>
              <p className="text-sm text-stone-600">Pay lower commissions on every sale and trade you make.</p>
            </div>
            <div>
              <div className="w-10 h-10 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold mb-4">3</div>
              <h4 className="font-bold mb-2 text-stone-900">Earn Benefits</h4>
              <p className="text-sm text-stone-600">Claim monthly bonus points and access premium features.</p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
