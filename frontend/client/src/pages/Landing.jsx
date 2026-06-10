import { useState, useEffect, useContext } from 'react';
import { Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { getSubscriptionTiers, getUserSubscription } from '../services/subscriptionService';
import logoImage from '../assets/logo.png';

export default function Landing() {
  const { token } = useContext(AuthContext);
  const [tiers, setTiers] = useState([]);
  const [currentSubscription, setCurrentSubscription] = useState(null);
  const [subscriptionLoading, setSubscriptionLoading] = useState(true);
  const [subscriptionError, setSubscriptionError] = useState(null);

  useEffect(() => {
    const fetchSubscriptions = async () => {
      setSubscriptionLoading(true);
      setSubscriptionError(null);

      try {
        const tiersData = await getSubscriptionTiers();
        setTiers(tiersData);

        if (token) {
          const subData = await getUserSubscription(token);
          setCurrentSubscription(subData);
        }
      } catch (error) {
        console.error('Error loading subscription plans:', error);
        setSubscriptionError('Unable to load subscription plans right now.');
      } finally {
        setSubscriptionLoading(false);
      }
    };

    fetchSubscriptions();
  }, [token]);

  return (
    <div className="min-h-screen bg-stone-50 text-stone-900 font-sans selection:bg-emerald-100 selection:text-emerald-950">
      

      {/* MAIN LAYOUT BLOCK */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24">
        
        {/* HERO SECTION */}
        <section className="text-center max-w-3xl mx-auto mb-28">
          <div className="inline-flex items-center gap-2 bg-emerald-50 border border-emerald-200/60 px-4 py-1.5 rounded-full text-xs font-semibold text-emerald-800 mb-6 shadow-sm">
            <svg className="w-3.5 h-3.5 text-emerald-600" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
            </svg>
            <span>The Philippines' First Gamified Plant Trading App</span>
          </div>
          
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold text-stone-950 tracking-tight leading-[1.1] mb-6">
            Trade Healthy Cuts.<br />
            <span className="text-emerald-700">Earn Points.</span> Get Paid.
          </h1>
          
          <p className="text-base sm:text-lg text-stone-500 italic font-medium mb-4">
            “Ang bawat palit, may kapalit!”
          </p>
          
          <p className="text-base sm:text-lg text-stone-600 max-w-2xl mx-auto mb-10 leading-relaxed">
            Turn your extra indoor propagations into real GCash rewards while building a premium, sustainable community with plantitos and plantitas near you.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <Link 
              to="/register" 
              className="w-full sm:w-auto px-8 py-3.5 bg-[#244c40] text-white rounded-xl font-semibold text-base shadow-md hover:bg-[#1a382f] transition-all duration-200 transform active:scale-[0.99]"
            >
              Start Earning Now
            </Link>
            <a 
              href="#how-it-works" 
              className="w-full sm:w-auto px-8 py-3.5 bg-white text-stone-700 border border-stone-200 rounded-xl font-semibold text-base hover:bg-stone-50 hover:border-stone-300 transition-all duration-200 text-center"
            >
              How It Works
            </a>
          </div>
        </section>

        {/* FEATURES GRID SECTION */}
        <section id="features" className="mb-28 scroll-mt-20">
          <div className="text-center mb-12">
            <h3 className="text-xs font-bold uppercase tracking-wider text-stone-400 mb-2">Core Ecosystem</h3>
            <h2 className="text-3xl font-bold text-stone-950 tracking-tight">Designed for Modern Collectors</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Feature 1 */}
            <div className="bg-white border border-stone-200/60 p-8 rounded-2xl shadow-sm hover:border-stone-300 transition-all duration-200">
              <div className="w-12 h-12 rounded-xl bg-emerald-50 border border-emerald-100/50 flex items-center justify-center text-xl mb-5 shadow-inner text-emerald-700">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4" />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-stone-900 tracking-tight mb-2">Trade Plants</h3>
              <p className="text-stone-500 text-sm leading-relaxed">Seamlessly swap premium cuts and rare indoor collections with verified local enthusiasts around Quezon City.</p>
            </div>

            {/* Feature 2 */}
            <div className="bg-white border border-stone-200/60 p-8 rounded-2xl shadow-sm hover:border-stone-300 transition-all duration-200">
              <div className="w-12 h-12 rounded-xl bg-amber-50 border border-amber-100/50 flex items-center justify-center text-xl mb-5 shadow-inner text-amber-600">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.907c.961 0 1.36 1.252.588 1.81l-3.97 2.88a1 1 0 00-.364 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.971-2.88a1 1 0 00-1.176 0l-3.97 2.88c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.364-1.118l-3.97-2.88c-.773-.558-.373-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-stone-900 tracking-tight mb-2">Earn Points</h3>
              <p className="text-stone-500 text-sm leading-relaxed">Get instantly rewarded with systemic platform points for every healthy trade action, constructive review, and referral.</p>
            </div>

            {/* Feature 3 */}
            <div className="bg-white border border-stone-200/60 p-8 rounded-2xl shadow-sm hover:border-stone-300 transition-all duration-200">
              <div className="w-12 h-12 rounded-xl bg-emerald-50 border border-emerald-100/50 flex items-center justify-center text-xl mb-5 shadow-inner text-[#244c40]">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-stone-900 tracking-tight mb-2">Cash to GCash</h3>
              <p className="text-stone-500 text-sm leading-relaxed">Convert accumulated trade ledger points cleanly into real capital straight to your GCash or utilize them at partner boutique nurseries.</p>
            </div>
          </div>
        </section>

        {/* SUBSCRIPTION PLANS SECTION */}
        <section id="subscriptions" className="mb-28 scroll-mt-20">
          <div className="text-center mb-12">
            <h3 className="text-xs font-bold uppercase tracking-wider text-stone-400 mb-2">Subscription</h3>
            <h2 className="text-3xl font-bold text-stone-950 tracking-tight">Choose a plan that boosts your trading</h2>
            <p className="max-w-2xl mx-auto text-stone-500 mt-3">See how PlantSwap Pro lowers commissions, unlocks premium listings, and rewards you with bonus points every month.</p>
          </div>

          {currentSubscription && (
            <div className="mb-8 max-w-4xl mx-auto bg-emerald-50 border border-emerald-100 rounded-3xl p-6 text-stone-900 shadow-sm">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                  <p className="text-xs uppercase tracking-[0.22em] text-emerald-700 font-semibold mb-2">Your current plan</p>
                  <p className="text-2xl font-bold">{currentSubscription.tier_details?.name || 'Free'}</p>
                </div>
                <span className="inline-flex items-center rounded-full bg-white px-4 py-2 text-sm font-semibold text-emerald-800 border border-emerald-200">
                  {currentSubscription.is_active ? 'Active subscription' : 'Inactive subscription'}
                </span>
              </div>
            </div>
          )}

          <div className="max-w-6xl mx-auto">
            {subscriptionLoading ? (
              <div className="rounded-3xl border border-stone-200 bg-white p-10 text-center">
                <div className="inline-block animate-spin rounded-full h-10 w-10 border-2 border-stone-200 border-b-[#244c40]"></div>
                <p className="text-stone-500 text-sm mt-4">Loading subscription plans...</p>
              </div>
            ) : subscriptionError ? (
              <div className="rounded-3xl border border-red-200 bg-red-50 p-8 text-center text-red-700">
                {subscriptionError}
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {tiers.map((tier) => (
                  <div key={tier.id} className="flex h-full flex-col rounded-3xl border border-stone-200 bg-white p-6 shadow-sm hover:shadow-md transition-all">
                    <div className="flex items-center justify-between mb-4">
                      <div>
                        <p className="text-xs uppercase tracking-[0.25em] text-stone-400 font-semibold">{tier.name}</p>
                        <p className="text-3xl font-bold text-[#244c40] mt-2">₱{tier.price}</p>
                      </div>
                      <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800">{tier.commission_rate ? `${(tier.commission_rate * 100).toFixed(0)}%` : 'Free'}</span>
                    </div>

                    <ul className="space-y-3 text-sm text-stone-600 mb-6 flex-1">
                      <li>{tier.monthly_bonus_points ? `+${tier.monthly_bonus_points} bonus points/month` : 'No monthly bonus points'}</li>
                      <li>{tier.featured_listings_per_month ? `${tier.featured_listings_per_month} featured listings/month` : 'Standard listing access'}</li>
                      <li>{tier.active_listings ? `${tier.active_listings} active listings` : 'Flexible listing count'}</li>
                    </ul>

                    <div className="text-sm text-stone-500 mb-6">{tier.description || 'Unlock more value with premium subscription benefits.'}</div>
                    <Link
                      to={token ? '/subscriptions' : '/login'}
                      className="mt-auto inline-flex items-center justify-center rounded-full bg-[#244c40] px-4 py-3 text-sm font-semibold text-white shadow-sm hover:bg-[#1a382f] transition-colors"
                    >
                      Subscribe Now
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* HOW IT WORKS SECTION */}
        <section id="how-it-works" className="mb-28 scroll-mt-20 border-t border-stone-200/60 pt-20">
          <div className="text-center mb-16">
            <h3 className="text-xs font-bold uppercase tracking-wider text-stone-400 mb-2">Gamified Architecture</h3>
            <h2 className="text-3xl font-bold text-stone-950 tracking-tight">How the Platform Works</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8">
            {[
              { step: "1", title: "Secure Registration", desc: "Create your unique profile & instantly secure a 200 point welcome bonus ledger." },
              { step: "2", title: "List Your Cuts", desc: "Upload clear images of your healthy props to automatically earn +10 points per item." },
              { step: "3", title: "Execute Trade", desc: "Complete transactions within the secure neighborhood network for +50 points." },
              { step: "4", title: "Instant Payout", desc: "Seamlessly convert your reward points directly into real GCash money." }
            ].map((item, idx) => (
              <div key={idx} className="text-center md:text-left group">
                <div className="w-10 h-10 bg-stone-100 text-stone-800 border border-stone-200 font-mono text-sm font-bold rounded-xl flex items-center justify-center mb-4 shadow-sm group-hover:bg-[#244c40] group-hover:text-white group-hover:border-[#244c40] transition-all duration-300">
                  {item.step}
                </div>
                <h4 className="font-bold text-stone-900 mb-1.5 tracking-tight">{item.title}</h4>
                <p className="text-stone-500 text-xs sm:text-sm leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* REWARDS MATRIX PARAMETERS */}
        <section className="mb-24 border-t border-stone-200/60 pt-20">
          <div className="text-center mb-12">
            <h3 className="text-xs font-bold uppercase tracking-wider text-stone-400 mb-2">Point Parameters</h3>
            <h2 className="text-3xl font-bold text-stone-950 tracking-tight">Earn Points Everywhere</h2>
          </div>

          <div className="bg-white border border-stone-200/60 rounded-2xl shadow-sm p-6 sm:p-8 max-w-4xl mx-auto">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              
              {/* Parameter 1 */}
              <div className="flex items-center justify-between p-4 bg-stone-50 border border-stone-100 rounded-xl">
                <div className="flex items-center gap-3">
                  <span className="bg-white w-9 h-9 rounded-lg border border-stone-200/40 flex items-center justify-center shadow-sm text-emerald-700">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                    </svg>
                  </span>
                  <span className="font-semibold text-stone-800 text-sm sm:text-base">List a New Plant</span>
                </div>
                <span className="text-xs font-bold bg-emerald-50 text-emerald-800 px-2.5 py-1 border border-emerald-100 rounded-full">+10 points</span>
              </div>

              {/* Parameter 2 */}
              <div className="flex items-center justify-between p-4 bg-stone-50 border border-stone-100 rounded-xl">
                <div className="flex items-center gap-3">
                  <span className="bg-white w-9 h-9 rounded-lg border border-stone-200/40 flex items-center justify-center shadow-sm text-stone-600">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
                    </svg>
                  </span>
                  <span className="font-semibold text-stone-800 text-sm sm:text-base">Complete Local Trade</span>
                </div>
                <span className="text-xs font-bold bg-emerald-50 text-emerald-800 px-2.5 py-1 border border-emerald-100 rounded-full">+50 points</span>
              </div>

              {/* Parameter 3 */}
              <div className="flex items-center justify-between p-4 bg-stone-50 border border-stone-100 rounded-xl">
                <div className="flex items-center gap-3">
                  <span className="bg-white w-9 h-9 rounded-lg border border-stone-200/40 flex items-center justify-center shadow-sm text-amber-500">
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                    </svg>
                  </span>
                  <span className="font-semibold text-stone-800 text-sm sm:text-base">Submit 5-Star Review</span>
                </div>
                <span className="text-xs font-bold bg-emerald-50 text-emerald-800 px-2.5 py-1 border border-emerald-100 rounded-full">+25 points</span>
              </div>

              {/* Parameter 4 */}
              <div className="flex items-center justify-between p-4 bg-stone-50 border border-stone-100 rounded-xl">
                <div className="flex items-center gap-3">
                  <span className="bg-white w-9 h-9 rounded-lg border border-stone-200/40 flex items-center justify-center shadow-sm text-blue-600">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                    </svg>
                  </span>
                  <span className="font-semibold text-stone-800 text-sm sm:text-base">Refer a New Collector</span>
                </div>
                <span className="text-xs font-bold bg-emerald-50 text-emerald-800 px-2.5 py-1 border border-emerald-100 rounded-full">+100 points</span>
              </div>

            </div>
            
            <div className="mt-8 pt-6 border-t border-stone-100 text-center">
              <p className="text-stone-500 text-sm">
                Conversion Protocol:{' '}
                <span className="font-bold text-[#244c40] bg-stone-100 px-2 py-0.5 rounded-md font-mono">100 points = ₱1.00</span> via verified GCash distribution.
              </p>
            </div>
          </div>
        </section>

        {/* FINAL CALL TO ACTION */}
        <section className="bg-[#244c40] text-white rounded-2xl p-8 sm:p-12 text-center relative overflow-hidden shadow-md">
          {/* Background pattern density mask */}
          <div className="absolute inset-0 opacity-5 bg-[radial-gradient(#fff_1px,transparent_1px)] [background-size:16px_16px]"></div>
          
          <div className="relative z-10 max-w-2xl mx-auto">
            <h3 className="text-2xl sm:text-3xl font-bold tracking-tight mb-3">Ready to monetise your propagation shelf?</h3>
            <p className="text-stone-200/80 text-sm sm:text-base mb-8">
              Why throw premium excess trimmings away when you can safely transition them into liquid assets?
            </p>
            <Link 
              to="/register" 
              className="inline-flex items-center gap-2 px-8 py-3 bg-white text-[#244c40] font-semibold rounded-xl text-sm shadow-md hover:bg-stone-50 transition-all duration-200 transform active:scale-[0.99]"
            >
              <span>Join PlantSwap Philippines</span>
              <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M14 5l7 7m0 0l-7 7m7-7H3" />
              </svg>
            </Link>
          </div>
        </section>

      </main>

      {/* GLOBAL FOOTER */}
      <footer className="border-t border-stone-200/40 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col sm:flex-row items-center justify-center gap-2 text-stone-400 text-xs sm:text-sm font-medium">
          <span>© 2026 PlantSwap Philippines</span>
          <span className="hidden sm:inline">|</span>
          <span className="flex items-center gap-1">
            Built sustainably for Plantitos & Plantitas

          </span>
        </div>
      </footer>

    </div>
  );
}