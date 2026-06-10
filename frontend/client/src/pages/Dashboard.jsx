import { useState, useEffect, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { 
  LayoutDashboard, 
  Users, 
  FileText, 
  TrendingUp, 
  DollarSign, 
  LogOut, 
  Database,
  Layers,
  Activity,
  UserCheck,
  ShieldCheck,
  CheckCircle2
} from 'lucide-react';

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshKey, setRefreshKey] = useState(0);
  const [activeTab, setActiveTab] = useState('overview');
  const [actionStatus, setActionStatus] = useState({});
  const [adminMessage, setAdminMessage] = useState('');
  const { user, token, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchAdminData = async () => {
      try {
        const response = await axios.get('http://localhost:8000/api/admin/dashboard/', {
          headers: { Authorization: `Bearer ${token}` }
        });
        setData(response.data);
      } catch (err) {
        console.error('Error fetching admin data:', err);
        if (err.response?.status === 403) {
          navigate('/');
        }
      } finally {
        setLoading(false);
      }
    };

    if (token) fetchAdminData();
  }, [token, navigate, refreshKey]);

  const handleLogout = () => {
    logout();
    navigate('/admin/login');
  };

  const handleCashoutAction = async (cashoutId, action) => {
    setAdminMessage('');
    setActionStatus((prev) => ({ ...prev, [cashoutId]: true }));

    try {
      await axios.post(
        `http://localhost:8000/api/admin/cashouts/${cashoutId}/${action}/`,
        {},
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      setAdminMessage(`Cashout ${action === 'approve' ? 'approved' : 'rejected'} successfully.`);
      setRefreshKey((prev) => prev + 1);
    } catch (err) {
      console.error(`Error ${action}ing cashout:`, err);
      setAdminMessage(err.response?.data?.detail || 'Unable to update cashout.');
    } finally {
      setActionStatus((prev) => ({ ...prev, [cashoutId]: false }));
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-stone-50 flex flex-col items-center justify-center font-sans">
        <div className="inline-block animate-spin rounded-full h-5 w-5 border-[1.5px] border-stone-300 border-b-[#244c40]"></div>
        <p className="text-stone-400 font-mono text-[10px] tracking-widest uppercase mt-4">Syncing core telemetry...</p>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="min-h-screen bg-stone-50 flex items-center justify-center px-4 font-sans">
        <div className="text-center max-w-sm bg-white border border-stone-200/60 p-8 rounded-xl shadow-sm">
          <div className="w-10 h-10 rounded-lg bg-red-50 border border-red-100 flex items-center justify-center mx-auto mb-4">
            <ShieldCheck className="w-5 h-5 text-red-600" />
          </div>
          <h2 className="text-base font-semibold text-stone-900 tracking-tight mb-1">Access Revoked</h2>
          <p className="text-stone-500 text-xs mb-6 leading-relaxed">Your credentials lack administrative clearances for this core system node.</p>
          <Link to="/admin/login" className="inline-block bg-[#244c40] text-white px-4 py-2 rounded-lg text-xs font-medium hover:bg-[#1a382f] transition-colors">
            Return to Authentication Gateway
          </Link>
        </div>
      </div>
    );
  }

  const { platform_stats, financial_metrics, points_economy, recent_activity } = data;

  const navigationTabs = [
    { id: 'overview', label: 'Overview Dashboard', icon: LayoutDashboard },
    { id: 'users', label: 'User Directory', icon: Users },
    { id: 'transactions', label: 'Ledger Audit', icon: FileText },
    { id: 'commissions', label: 'Platform Revenue', icon: TrendingUp },
    { id: 'cashouts', label: 'GCash Pipeline', icon: DollarSign },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#eef6f1] via-[#f4fbf8] to-white text-stone-900 font-sans selection:bg-emerald-100 selection:text-emerald-950 flex flex-row antialiased">
      
      {/* FIXED SIDEBAR ARCHITECTURE */}
      <aside className="w-64 bg-[#0f2e1f] border-r border-emerald-100/10 fixed inset-y-0 left-0 z-50 flex flex-col justify-between shadow-2xl shadow-emerald-500/10">
        <div className="p-6">
          
          {/* Brand Framing */}
          <div className="flex items-center gap-3 mb-8">
            <div className="w-10 h-10 rounded-3xl bg-gradient-to-br from-emerald-400 to-[#0b3d2a] flex items-center justify-center text-white font-bold shadow-lg shadow-emerald-600/20">
              P
            </div>
            <div className="flex flex-col">
              <span className="text-sm font-semibold uppercase tracking-[0.28em] text-emerald-200 leading-none">PlantSwap</span>
              <span className="text-[9px] font-mono text-emerald-300 tracking-wider uppercase mt-1">Admin Panel</span>
            </div>
          </div>

          {/* Navigation Matrix */}
          <nav className="space-y-2">
            {navigationTabs.map(tab => {
              const IsActive = activeTab === tab.id;
              const IconComponent = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-3xl text-sm font-semibold transition-all shadow-sm ${
                    IsActive
                      ? 'bg-emerald-500/15 text-emerald-100 shadow-emerald-500/20'
                      : 'text-emerald-100/75 hover:text-white hover:bg-white/10'
                  }`}
                >
                  <IconComponent className={`w-4 h-4 shrink-0 ${IsActive ? 'text-emerald-300' : 'text-emerald-200/80'}`} />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* RE-ENGINEERED PREMIUM LOGOUT BUTTON NODE */}
        <div className="p-4 border-t border-stone-100 bg-stone-50/40">
          <div className="flex items-center justify-between gap-3 bg-white border border-stone-200/60 p-2.5 rounded-xl shadow-sm">
            <div className="min-w-0 flex flex-col pl-1.5">
              <span className="text-[10px] font-mono uppercase tracking-wider text-stone-400 leading-none">Logout Here</span>
              <span className="text-xs font-semibold text-stone-700 truncate mt-1">{user?.username || 'root_node'}</span>
            </div>
            <button 
              onClick={handleLogout}
              title="Terminate System Session"
              className="p-2 text-stone-400 hover:text-red-600 hover:bg-red-50 border border-transparent hover:border-red-100 rounded-lg transition-all shrink-0"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* MAIN VIEWPORT FRAME */}
      <div className="flex-1 pl-64 min-h-screen flex flex-col">
        
        {/* UPPER APPLICATION HEADER */}
        <header className="h-16 bg-white/90 backdrop-blur-xl border-b border-emerald-100/40 sticky top-0 z-40 px-8 flex items-center justify-between shadow-sm shadow-emerald-200/40">
          <div className="flex items-center gap-3">
            <span className="text-xs font-semibold tracking-[0.28em] uppercase text-emerald-700">
              {navigationTabs.find(t => t.id === activeTab)?.label}
            </span>
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
          </div>

        </header>

        {/* CORE ANALYTICS ENGINE */}
        <main className="flex-1 p-8 max-w-5xl w-full mx-auto">
          
          {/* OVERVIEW TAB */}
          {activeTab === 'overview' && (
            <>
              {/* Metric Layout Parameters */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                <div className="bg-white/90 border border-emerald-100 rounded-[2rem] p-5 shadow-2xl shadow-emerald-100/40">
                  <div className="flex items-center justify-between mb-3 text-emerald-600">
                    <span className="text-[10px] font-semibold uppercase tracking-[0.28em]">Total Directory</span>
                    <Users className="w-4 h-4" />
                  </div>
                  <p className="text-3xl font-bold text-stone-950 tracking-tight">{platform_stats.users.total}</p>
                  <p className="text-xs text-emerald-500 font-semibold mt-3">+{platform_stats.users.new_this_month} net new account profiles</p>
                </div>

                <div className="bg-white/90 border border-emerald-100 rounded-[2rem] p-5 shadow-2xl shadow-emerald-100/25">
                  <div className="flex items-center justify-between mb-3 text-emerald-600">
                    <span className="text-[10px] font-semibold uppercase tracking-[0.28em]">Settled Swaps</span>
                    <Layers className="w-4 h-4" />
                  </div>
                  <p className="text-3xl font-bold text-stone-950 tracking-tight">{platform_stats.trades.completed}</p>
                  <p className="text-xs text-stone-500 mt-3">{platform_stats.trades.success_rate}% completion rate</p>
                </div>

                <div className="bg-white/90 border border-emerald-100 rounded-[2rem] p-5 shadow-2xl shadow-emerald-100/25">
                  <div className="flex items-center justify-between mb-3 text-emerald-600">
                    <span className="text-[10px] font-semibold uppercase tracking-[0.28em]">Gross Fees</span>
                    <TrendingUp className="w-4 h-4" />
                  </div>
                  <p className="text-3xl font-bold text-[#1f5f3c] tracking-tight">₱{financial_metrics.commissions.total_earned.toFixed(2)}</p>
                  <p className="text-xs text-stone-500 mt-3">₱{financial_metrics.commissions.this_month.toFixed(2)} current cycle</p>
                </div>

                <div className="bg-white/90 border border-emerald-100 rounded-[2rem] p-5 shadow-2xl shadow-emerald-100/25">
                  <div className="flex items-center justify-between mb-3 text-emerald-600">
                    <span className="text-[10px] font-semibold uppercase tracking-[0.28em]">Disbursed Capital</span>
                    <DollarSign className="w-4 h-4" />
                  </div>
                  <p className="text-3xl font-bold text-stone-950 tracking-tight">₱{financial_metrics.cashouts.total_value.toFixed(2)}</p>
                  <p className="text-xs text-amber-700 font-semibold mt-3">{financial_metrics.cashouts.pending} pending payouts</p>
                </div>
              </div>

              <div className="rounded-3xl bg-white/90 border border-stone-200/60 p-5 shadow-sm mb-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-base font-semibold text-stone-900">Top Payout Candidates</h3>
                  <span className="text-xs uppercase tracking-[0.24em] text-stone-400">Cashout view</span>
                </div>
                <div className="space-y-3">
                  {data.top_users?.length ? (
                    data.top_users.slice(0, 6).map((user) => (
                      <div key={user.id} className="rounded-2xl bg-stone-50 p-4 border border-stone-200/80 flex items-center justify-between gap-4">
                        <div>
                          <p className="font-semibold text-stone-900">{user.username}</p>
                          <p className="text-sm text-stone-500">{user.points} pts · {user.level}</p>
                        </div>
                        <div className="text-right">
                          <p className="font-semibold text-[#244c40]">₱{user.cashout_value.toFixed(2)}</p>
                          <p className="text-xs uppercase tracking-[0.24em] text-stone-400">potential</p>
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="text-sm text-stone-500">No leaderboard data available yet.</p>
                  )}
                </div>
              </div>

              {/* Utility Framework Hyperlinks */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                <a
                  href="http://localhost:8000/admin"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-gradient-to-br from-emerald-50/90 to-white border border-emerald-100 rounded-[1.5rem] p-5 hover:shadow-xl hover:shadow-emerald-200/50 transition-all group flex items-center justify-between"
                >
                  <div>
                    <h3 className="font-semibold text-stone-900 text-xs group-hover:text-[#244c40] transition-colors">Django Admin Interface</h3>
                    <p className="text-[11px] text-stone-400 mt-0.5">Raw relational engine control.</p>
                  </div>
                  <Database className="w-4 h-4 text-stone-400 group-hover:text-[#244c40] transition-colors" />
                </a>

                <button onClick={() => setActiveTab('users')} className="bg-white/90 border border-emerald-100 rounded-[1.5rem] p-5 hover:border-emerald-200 text-left transition-all group flex items-center justify-between shadow-sm shadow-emerald-100/40">
                  <div>
                    <h3 className="font-semibold text-stone-900 text-xs group-hover:text-[#11482f] transition-colors">User Demographics</h3>
                    <p className="text-[11px] text-stone-500 mt-0.5">Enforce account constraints.</p>
                  </div>
                  <UserCheck className="w-4 h-4 text-emerald-500 group-hover:text-[#11482f] transition-colors" />
                </button>

                <button onClick={() => setActiveTab('commissions')} className="bg-white/90 border border-emerald-100 rounded-[1.5rem] p-5 hover:border-emerald-200 text-left transition-all group flex items-center justify-between shadow-sm shadow-emerald-100/40">
                  <div>
                    <h3 className="font-semibold text-stone-900 text-xs group-hover:text-[#11482f] transition-colors">Revenue Channels</h3>
                    <p className="text-[11px] text-stone-500 mt-0.5">Verify exchange processing rates.</p>
                  </div>
                  <Activity className="w-4 h-4 text-emerald-500 group-hover:text-[#11482f] transition-colors" />
                </button>
              </div>

              {/* Functional Ledger Split Columns */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-white/90 border border-emerald-100 rounded-[1.75rem] p-5 shadow-2xl shadow-emerald-100/30">
                  <h2 className="font-semibold text-stone-900 text-xs mb-4 pb-2 border-b border-emerald-100">Latest Platform Accessions</h2>
                  <div className="divide-y divide-emerald-100/70">
                    {recent_activity.users.slice(0, 5).map(u => (
                      <div key={u.id} className="flex items-center justify-between gap-4 py-3 first:pt-0 last:pb-0">
                        <div className="min-w-0">
                          <p className="font-medium text-stone-900 text-xs truncate">{u.username}</p>
                          <p className="text-[10px] font-mono text-stone-400 truncate mt-0.5">{u.email}</p>
                        </div>
                        <div className="text-right whitespace-nowrap">
                          <p className="text-xs font-mono font-semibold text-emerald-800 bg-emerald-50 border border-emerald-100/40 px-2 py-0.5 rounded">{u.points.toLocaleString()} PTS</p>
                          <p className="text-[9px] font-mono text-stone-400 uppercase mt-1">{u.level}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-white/90 border border-emerald-100 rounded-[1.75rem] p-5 shadow-2xl shadow-emerald-100/30">
                  <h2 className="font-semibold text-stone-900 text-xs mb-4 pb-2 border-b border-emerald-100">Pending Settlement Pipeline</h2>
                  <div className="divide-y divide-emerald-100/70">
                    {recent_activity.cashouts.filter(c => c.status === 'pending').slice(0, 5).map(cashout => (
                      <div key={cashout.id} className="flex items-center justify-between gap-4 py-3 first:pt-0 last:pb-0">
                        <div className="min-w-0">
                          <p className="font-medium text-stone-900 text-xs truncate">{cashout.username}</p>
                          <p className="text-[10px] font-mono text-stone-400 mt-0.5">GCash Gateway: {cashout.gcash_number}</p>
                        </div>
                        <div className="text-right whitespace-nowrap">
                          <p className="text-xs font-bold text-stone-950">₱{parseFloat(cashout.cash_value).toFixed(2)}</p>
                          <p className="text-[9px] font-mono text-amber-700 bg-amber-50 px-1.5 py-0.2 border border-amber-100/30 rounded mt-1">{cashout.points_amount} pts burned</p>
                        </div>
                      </div>
                    ))}
                    {recent_activity.cashouts.filter(c => c.status === 'pending').length === 0 && (
                      <div className="text-center py-8">
                        <p className="text-[10px] font-mono text-stone-400 uppercase tracking-wide">Liquidation pipeline clear</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </>
          )}

          {/* USERS TAB */}
          {activeTab === 'users' && (
            <div className="bg-white/90 border border-emerald-100 rounded-[1.75rem] p-6 shadow-2xl shadow-emerald-100/30">
              <div className="mb-6 border-b border-emerald-100 pb-4">
                <h2 className="text-sm font-semibold text-stone-900 tracking-tight">Ecosystem Demographics</h2>
                <p className="text-[11px] text-stone-500 mt-0.5">Metrics distributed across registered dynamic parameters.</p>
              </div>
              
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                <div className="bg-emerald-50/90 border border-emerald-100 rounded-[1.25rem] p-5">
                  <p className="text-base font-bold text-stone-950 tracking-tight">{platform_stats.users.total}</p>
                  <p className="text-[10px] font-mono text-emerald-700 uppercase tracking-wide mt-1">Total Profile Records</p>
                </div>
                <div className="bg-emerald-50/90 border border-emerald-100 rounded-[1.25rem] p-5">
                  <p className="text-base font-bold text-stone-950 tracking-tight">{platform_stats.users.active}</p>
                  <p className="text-[10px] font-mono text-emerald-700 uppercase tracking-wide mt-1">System Heartbeats</p>
                </div>
                <div className="bg-emerald-50/90 border border-emerald-100 rounded-[1.25rem] p-5">
                  <p className="text-base font-bold text-stone-950 tracking-tight">{platform_stats.users.new_this_month}</p>
                  <p className="text-[10px] font-mono text-emerald-700 uppercase tracking-wide mt-1">Monthly Accessions</p>
                </div>
                <div className="bg-emerald-50/90 border border-emerald-100 rounded-[1.25rem] p-5">
                  <p className="text-base font-bold text-stone-950 tracking-tight">{points_economy.average_per_user.toFixed(0)}</p>
                  <p className="text-[10px] font-mono text-emerald-700 uppercase tracking-wide mt-1">Mean Point Allocation</p>
                </div>
              </div>

              <div>
                <h3 className="font-mono text-[10px] uppercase tracking-wider text-emerald-700 mb-3">Gamified Tier Stratification</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {Object.entries(platform_stats.users.by_level).map(([level, count]) => (
                    <div key={level} className="flex items-center justify-between p-4 border border-emerald-100 rounded-3xl bg-emerald-50/70 shadow-sm shadow-emerald-100/50">
                      <span className="text-xs font-semibold text-stone-900">{level}</span>
                      <span className="text-[10px] font-mono font-semibold text-[#244c40] bg-emerald-100/90 px-2 py-0.5 rounded-full border border-emerald-200">{count} profiles</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TRANSACTIONS TAB */}
          {activeTab === 'transactions' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-white/90 border border-emerald-100 rounded-[1.75rem] p-5 shadow-2xl shadow-emerald-100/30">
                <h3 className="font-semibold text-stone-900 text-xs mb-4 pb-2 border-b border-emerald-100">Exchange Architecture Logs</h3>
                <div className="space-y-3">
                  {[
                    { label: "Aggregated Requests", value: platform_stats.trades.total, color: "text-stone-900" },
                    { label: "Verification Protocols Awaiting", value: platform_stats.trades.pending, color: "text-amber-700 font-medium" },
                    { label: "Approved Operational Exchanges", value: platform_stats.trades.accepted, color: "text-blue-700 font-medium" },
                    { label: "Completed Success Protocols", value: platform_stats.trades.completed, color: "text-emerald-800 font-medium" },
                    { label: "Rejected Configuration Nodes", value: platform_stats.trades.rejected, color: "text-stone-500" },
                  ].map((item, idx) => (
                    <div key={idx} className="flex justify-between p-3 bg-emerald-50/80 border border-emerald-100 rounded-3xl text-xs">
                      <span className="font-mono text-emerald-700 uppercase tracking-wide">{item.label}</span>
                      <span className={`font-mono ${item.color}`}>{item.value}</span>
                    </div>
                  ))}
                  <div className="p-3 bg-white border border-emerald-100 rounded-3xl flex justify-between items-center text-xs mt-4 shadow-sm">
                    <span className="font-medium text-emerald-900 flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" /> System Success Threshold
                    </span>
                    <span className="font-mono font-bold text-emerald-800">{platform_stats.trades.success_rate}%</span>
                  </div>
                </div>
              </div>

              <div className="bg-white/90 border border-emerald-100 rounded-[1.75rem] p-5 shadow-2xl shadow-emerald-100/30">
                <h3 className="font-semibold text-stone-900 text-xs mb-4 pb-2 border-b border-emerald-100">Commercial Pipeline Settlements</h3>
                <div className="space-y-3">
                  {[
                    { label: "Marketplace Index Orders", value: platform_stats.sales.total, color: "text-stone-900" },
                    { label: "Pending Asset Fullfilment", value: platform_stats.sales.pending, color: "text-amber-700 font-medium" },
                    { label: "Completed Settlement Runs", value: platform_stats.sales.completed, color: "text-emerald-800 font-medium" },
                    { label: "Terminated Platform Orders", value: platform_stats.sales.cancelled, color: "text-stone-400" },
                  ].map((item, idx) => (
                    <div key={idx} className="flex justify-between p-3 bg-emerald-50/80 border border-emerald-100 rounded-3xl text-xs">
                      <span className="font-mono text-emerald-700 uppercase tracking-wide">{item.label}</span>
                      <span className={`font-mono ${item.color}`}>{item.value}</span>
                    </div>
                  ))}
                  <div className="p-3 bg-gradient-to-r from-emerald-700 to-teal-600 text-white rounded-3xl flex justify-between items-center text-xs mt-6 shadow-sm">
                    <span className="font-mono uppercase tracking-wider text-stone-200 text-[9px]">Gross Revenue Index</span>
                    <span className="font-bold">₱{platform_stats.sales.total_revenue.toFixed(2)}</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* COMMISSIONS TAB */}
          {activeTab === 'commissions' && (
            <div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                <div className="bg-gradient-to-br from-emerald-700 to-teal-700 text-white rounded-[1.75rem] p-5 shadow-2xl shadow-emerald-200/20">
                  <p className="text-stone-200 font-mono text-[9px] uppercase tracking-wider mb-1">Total Ledger Fees</p>
                  <p className="text-lg font-bold tracking-tight">₱{financial_metrics.commissions.total_earned.toFixed(2)}</p>
                </div>
                <div className="bg-white/90 border border-emerald-100 rounded-[1.75rem] p-5 shadow-2xl shadow-emerald-100/20">
                  <p className="text-emerald-700 font-mono text-[9px] uppercase tracking-wider mb-1">Current Cycle</p>
                  <p className="text-lg font-bold text-stone-950 tracking-tight">₱{financial_metrics.commissions.this_month.toFixed(2)}</p>
                </div>
                <div className="bg-white/90 border border-emerald-100 rounded-[1.75rem] p-5 shadow-2xl shadow-emerald-100/20">
                  <p className="text-emerald-700 font-mono text-[9px] uppercase tracking-wider mb-1">Via Trade Exchanges</p>
                  <p className="text-lg font-bold text-stone-950 tracking-tight">₱{financial_metrics.commissions.from_trades.toFixed(2)}</p>
                </div>
                <div className="bg-white/90 border border-emerald-100 rounded-[1.75rem] p-5 shadow-2xl shadow-emerald-100/20">
                  <p className="text-emerald-700 font-mono text-[9px] uppercase tracking-wider mb-1">Via Store Orders</p>
                  <p className="text-lg font-bold text-stone-950 tracking-tight">₱{financial_metrics.commissions.from_sales.toFixed(2)}</p>
                </div>
              </div>

              <div className="bg-white/90 border border-emerald-100 rounded-[1.75rem] p-5 shadow-2xl shadow-emerald-100/20">
                <h3 className="font-semibold text-stone-900 text-xs mb-4">Historical Revenue Stream Audit</h3>
                <div className="divide-y divide-emerald-100/70">
                  {recent_activity.commissions.slice(0, 10).map(comm => (
                    <div key={comm.id} className="flex items-center justify-between gap-4 py-3 first:pt-0 last:pb-0">
                      <div>
                        <p className="font-mono text-[10px] uppercase font-semibold text-stone-700 tracking-wide">{comm.transaction_type}</p>
                        <p className="text-[10px] text-stone-400 font-mono mt-0.5">Audit Trace ID #{comm.transaction_id}</p>
                      </div>
                      <p className="text-xs font-mono font-bold text-[#244c40] bg-emerald-50/80 border border-emerald-100/30 px-2 py-1 rounded">
                        +₱{parseFloat(comm.amount).toFixed(2)}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* CASHOUTS TAB */}
          {activeTab === 'cashouts' && (
            <div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                <div className="bg-white/90 border border-emerald-100 rounded-[1.5rem] p-5 shadow-2xl shadow-emerald-100/20">
                  <p className="text-base font-bold text-stone-950 tracking-tight">{financial_metrics.cashouts.total_requests}</p>
                  <p className="text-[10px] font-mono text-emerald-700 uppercase mt-0.5">Aggregated Applications</p>
                </div>
                <div className="bg-amber-50/90 border border-amber-100 rounded-[1.5rem] p-5 shadow-2xl shadow-amber-100/20">
                  <p className="text-base font-bold text-amber-800 tracking-tight">{financial_metrics.cashouts.pending}</p>
                  <p className="text-[10px] font-mono text-amber-700 uppercase mt-0.5">Awaiting Audit Execution</p>
                </div>
                <div className="bg-emerald-50/90 border border-emerald-100 rounded-[1.5rem] p-5 shadow-2xl shadow-emerald-100/20">
                  <p className="text-base font-bold text-emerald-800 tracking-tight">{financial_metrics.cashouts.approved}</p>
                  <p className="text-[10px] font-mono text-emerald-700 uppercase mt-0.5">Settled Pipeline Disbursals</p>
                </div>
                <div className="bg-white/90 border border-emerald-100 rounded-[1.5rem] p-5 shadow-2xl shadow-emerald-100/20">
                  <p className="text-base font-bold text-stone-950 tracking-tight">₱{financial_metrics.cashouts.total_value.toFixed(2)}</p>
                  <p className="text-[10px] font-mono text-stone-400 uppercase mt-0.5">Total Outflow Capital</p>
                </div>
              </div>

              <div className="bg-white/90 border border-emerald-100 rounded-[1.75rem] p-5 shadow-2xl shadow-emerald-100/20">
                <h3 className="font-semibold text-stone-900 text-xs mb-4">Liquidation Authentication Pipeline</h3>
                <div className="divide-y divide-emerald-100/70">
                  {adminMessage && (
                    <div className="mb-4 rounded-2xl border border-emerald-100 bg-emerald-50 p-3 text-sm text-emerald-800">
                      {adminMessage}
                    </div>
                  )}
                  {recent_activity.cashouts.map(cashout => {
                    const statusStyles = {
                      approved: 'bg-emerald-50 text-emerald-800 border-emerald-100/50',
                      rejected: 'bg-red-50 text-red-700 border-red-100/50',
                      pending: 'bg-amber-50 text-amber-800 border-amber-100/50'
                    }[cashout.status] || 'bg-stone-50 text-stone-500';

                    return (
                      <div key={cashout.id} className="flex flex-col gap-3 border-b border-emerald-100/70 py-3 first:pt-0 last:pb-0">
                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                          <div>
                            <p className="font-medium text-stone-900 text-xs">{cashout.username}</p>
                            <p className="text-[10px] font-mono text-stone-400 mt-0.5">
                              M-Wallet Route: <span className="text-stone-700 font-semibold">{cashout.gcash_number}</span> • {cashout.points_amount} points processed
                            </p>
                          </div>
                          <div className="text-right whitespace-nowrap">
                            <p className="text-xs font-bold text-stone-950">₱{parseFloat(cashout.cash_value).toFixed(2)}</p>
                            <span className={`inline-block font-mono text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 border rounded mt-1 ${statusStyles}`}>
                              {cashout.status}
                            </span>
                          </div>
                        </div>

                        {cashout.status === 'pending' && (
                          <div className="flex flex-wrap gap-2">
                            <button
                              onClick={() => handleCashoutAction(cashout.id, 'approve')}
                              disabled={actionStatus[cashout.id]}
                              className="rounded-xl bg-emerald-600 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-700 transition disabled:cursor-not-allowed disabled:bg-emerald-300"
                            >
                              {actionStatus[cashout.id] ? 'Processing...' : 'Approve'}
                            </button>
                            <button
                              onClick={() => handleCashoutAction(cashout.id, 'reject')}
                              disabled={actionStatus[cashout.id]}
                              className="rounded-xl border border-red-200 bg-white px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-50 transition disabled:cursor-not-allowed disabled:border-red-100 disabled:text-red-300"
                            >
                              {actionStatus[cashout.id] ? 'Processing...' : 'Reject'}
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

        </main>
      </div>
    </div>
  );
}