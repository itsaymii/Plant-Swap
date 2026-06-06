import { Link } from 'react-router-dom';

export default function Landing() {
  return (
    <div className="min-h-screen bg-stone-50 text-stone-900 font-sans selection:bg-emerald-100 selection:text-emerald-950">
      
      {/* GLOBAL LANDING NAVIGATION HEADER */}
      <header className="sticky top-0 bg-white/80 backdrop-blur-md border-b border-stone-100 z-50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex justify-between items-center">
          {/* Logo & Brand */}
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-[#244c40] flex items-center justify-center text-white font-bold text-sm">
              P
            </div>
            <span className="text-xl font-bold tracking-tight text-stone-900">PlantSwap</span>
          </div>

          {/* Nav Links & CTA */}
          <div className="flex items-center gap-6">
            <a href="#features" className="text-sm font-medium text-stone-500 hover:text-stone-900 transition-colors hidden sm:block">Features</a>
            <a href="#how-it-works" className="text-sm font-medium text-stone-500 hover:text-stone-900 transition-colors hidden sm:block">How It Works</a>
            <Link 
              to="/login" 
              className="text-sm font-semibold text-[#244c40] hover:text-[#1a382f] transition-colors"
            >
              Sign In
            </Link>
            <Link 
              to="/register" 
              className="bg-[#244c40] text-white px-4 py-2 rounded-xl text-sm font-semibold shadow-sm hover:bg-[#1a382f] transition-all duration-200 active:scale-[0.98]"
            >
              Get Started
            </Link>
          </div>
        </div>
      </header>

      {/* MAIN CONTENT BLOCK */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24">
        
        {/* HERO SECTION */}
        <section className="text-center max-w-3xl mx-auto mb-24">
          <div className="inline-flex items-center gap-2 bg-emerald-50 border border-emerald-200/60 px-4 py-1.5 rounded-full text-xs font-semibold text-emerald-800 mb-6 shadow-sm">
            <span>🌱</span>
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
            <div className="bg-white border border-stone-200/60 p-8 rounded-2xl shadow-sm hover:border-stone-300 transition-all duration-200">
              <div className="w-12 h-12 rounded-xl bg-stone-50 border border-stone-100 flex items-center justify-center text-2xl mb-5 shadow-inner">🪴</div>
              <h3 className="text-xl font-bold text-stone-900 tracking-tight mb-2">Trade Plants</h3>
              <p className="text-stone-500 text-sm leading-relaxed">Seamlessly swap premium cuts and rare indoor collections with verified local enthusiasts around your community.</p>
            </div>

            <div className="bg-white border border-stone-200/60 p-8 rounded-2xl shadow-sm hover:border-stone-300 transition-all duration-200">
              <div className="w-12 h-12 rounded-xl bg-stone-50 border border-stone-100 flex items-center justify-center text-2xl mb-5 shadow-inner">⭐</div>
              <h3 className="text-xl font-bold text-stone-900 tracking-tight mb-2">Earn Points</h3>
              <p className="text-stone-500 text-sm leading-relaxed">Get instantly rewarded with systemic platform points for every healthy trade action, constructive review, and referral.</p>
            </div>

            <div className="bg-white border border-stone-200/60 p-8 rounded-2xl shadow-sm hover:border-stone-300 transition-all duration-200">
              <div className="w-12 h-12 rounded-xl bg-stone-50 border border-stone-100 flex items-center justify-center text-2xl mb-5 shadow-inner">💸</div>
              <h3 className="text-xl font-bold text-stone-900 tracking-tight mb-2">Cash to GCash</h3>
              <p className="text-stone-500 text-sm leading-relaxed">Convert accumulated trade ledger points cleanly into real capital straight to your GCash or utilize them at partner boutique nurseries.</p>
            </div>
          </div>
        </section>

        {/* HOW IT WORKS SECTION */}
        <section id="how-it-works" className="mb-28 scroll-mt-20 border-t border-stone-200/60 pt-20">
          <div className="text-center mb-16">
            <h3 className="text-xs font-bold uppercase tracking-wider text-stone-400 mb-2">Gamified Architecture</h3>
            <h2 className="text-3xl font-bold text-stone-950 tracking-tight">How the Platform Works</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8 relative">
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

        {/* REWARDS STRUCTURE SECTION */}
        <section className="mb-24 border-t border-stone-200/60 pt-20">
          <div className="text-center mb-12">
            <h3 className="text-xs font-bold uppercase tracking-wider text-stone-400 mb-2">Point Parameters</h3>
            <h2 className="text-3xl font-bold text-stone-950 tracking-tight">Earn Points Everywhere</h2>
          </div>

          <div className="bg-white border border-stone-200/60 rounded-2xl shadow-sm p-6 sm:p-8 max-w-4xl mx-auto">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[
                { icon: "🌱", action: "List a New Plant", pts: "+10 points" },
                { icon: "🤝", action: "Complete Local Trade", pts: "+50 points" },
                { icon: "⭐", action: "Submit 5-Star Review", pts: "+25 points" },
                { icon: "👥", action: "Refer a New Collector", pts: "+100 points" }
              ].map((item, idx) => (
                <div key={idx} className="flex items-center justify-between p-4 bg-stone-50 border border-stone-100 rounded-xl">
                  <div className="flex items-center gap-3">
                    <span className="text-xl bg-white w-9 h-9 rounded-lg border border-stone-200/40 flex items-center justify-center shadow-sm">{item.icon}</span>
                    <span className="font-semibold text-stone-800 text-sm sm:text-base">{item.action}</span>
                  </div>
                  <span className="text-xs font-bold bg-emerald-50 text-emerald-800 px-2.5 py-1 border border-emerald-100 rounded-full">{item.pts}</span>
                </div>
              ))}
            </div>
            
            <div className="mt-8 pt-6 border-t border-stone-100 text-center">
              <p className="text-stone-500 text-sm">
                Conversion Protocol:{' '}
                <span className="font-bold text-[#244c40] bg-stone-100 px-2 py-0.5 rounded-md font-mono">100 points = ₱1.00</span> via verified GCash distribution.
              </p>
            </div>
          </div>
        </section>

        {/* FINAL CALL TO ACTION (CTA) */}
        <section className="bg-[#244c40] text-white rounded-2xl p-8 sm:p-12 text-center relative overflow-hidden shadow-md">
          {/* Subtle background geometric mask */}
          <div className="absolute inset-0 opacity-5 bg-[radial-gradient(#fff_1px,transparent_1px)] [background-size:16px_16px]"></div>
          
          <div className="relative z-10 max-w-2xl mx-auto">
            <h3 className="text-2xl sm:text-3xl font-bold tracking-tight mb-3">Ready to monetise your propagation shelf?</h3>
            <p className="text-stone-200/80 text-sm sm:text-base mb-8">
              Why throw premium excess trimmings away when you can safely transition them into liquid assets?
            </p>
            <Link 
              to="/register" 
              className="inline-block px-8 py-3 bg-white text-[#244c40] font-semibold rounded-xl text-sm shadow-md hover:bg-stone-50 transition-all duration-200 transform active:scale-[0.99]"
            >
              Join PlantSwap Philippines →
            </Link>
          </div>
        </section>

      </main>

      {/* FOOTER BLOCK */}
      <footer className="border-t border-stone-200/40 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 text-center text-stone-400 text-xs sm:text-sm font-medium">
          <p>© 2026 PlantSwap Philippines 🇵🇭 | Built sustainably for Plantitos & Plantitas</p>
        </div>
      </footer>

    </div>
  );
}