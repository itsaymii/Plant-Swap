import { useState, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';

export default function ListPlant() {
  const [formData, setFormData] = useState({ name: '', description: '', image_url: '' });
  const [status, setStatus] = useState({ type: '', message: '' }); // Mas professional na alert alternative
  const { token } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post('http://localhost:8000/api/plants/', formData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      setStatus({ type: 'success', message: '🌱 Plant listed successfully! You earned +10 Points!' });
      
      // Mag-navigate pabalik pagkatapos ng maikling delay para makita ang tagumpay na notice
      setTimeout(() => {
        navigate('/');
      }, 2000);
    } catch (err) {
      setStatus({ type: 'error', message: 'Failed to list plant. Please check your token or inputs.' });
    }
  };

  return (
    <div className="min-h-screen bg-stone-50 text-stone-900 font-sans py-12 px-4 sm:px-6">
      
      {/* Back to Home Navigation Link */}
      <div className="max-w-xl mx-auto mb-6">
        <Link to="/" className="inline-flex items-center gap-2 text-sm font-medium text-stone-500 hover:text-[#244c40] transition-colors group">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4 transform group-hover:-translate-x-0.5 transition-transform">
            <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5 3 12m0 0 7.5-7.5M3 12h18" />
          </svg>
          Back to Marketplace
        </Link>
      </div>

      {/* Main Listing Card Container */}
      <div className="max-w-xl mx-auto bg-white border border-stone-200/60 p-6 sm:p-8 rounded-2xl shadow-sm">
        
        {/* Header Block */}
        <div className="mb-6 pb-6 border-b border-stone-100">
          <div className="flex justify-between items-start">
            <div>
              <h2 className="text-2xl font-bold text-stone-950 tracking-tight">List a Plant</h2>
              <p className="text-stone-500 text-sm mt-1">Share your propagation cuts with the green community.</p>
            </div>
            {/* Minimalist Badge */}
            <div className="bg-emerald-50 text-emerald-800 px-3 py-1 rounded-full text-xs font-bold border border-emerald-100/50">
              +10 Points
            </div>
          </div>
        </div>

        {/* Dynamic Status Notifications */}
        {status.message && (
          <div className={`p-4 rounded-xl mb-6 text-sm border font-medium transition-all ${
            status.type === 'success' 
              ? 'bg-emerald-50/60 border-emerald-200 text-emerald-800' 
              : 'bg-red-50/60 border-red-200 text-red-800'
          }`}>
            {status.message}
          </div>
        )}
        
        {/* Submission Form Architecture */}
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-stone-700 mb-2">Plant Name</label>
            <input 
              type="text" 
              className="w-full p-3 bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-700 text-stone-900 placeholder-stone-400 transition-all duration-200" 
              placeholder="e.g., Monstera Deliciosa" 
              onChange={e => setFormData({...formData, name: e.target.value})} 
              required 
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-stone-700 mb-2">Description</label>
            <textarea 
              className="w-full p-3 bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-700 text-stone-900 placeholder-stone-400 transition-all duration-200 resize-none" 
              rows="4" 
              placeholder="Describe condition, size, history, and basic care instructions..." 
              onChange={e => setFormData({...formData, description: e.target.value})} 
              required 
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-stone-700 mb-2">Image URL <span className="text-stone-400 font-normal">(MVP Direct Source)</span></label>
            <input 
              type="url" 
              className="w-full p-3 bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-700 text-stone-900 placeholder-stone-400 transition-all duration-200" 
              placeholder="https://images.unsplash.com/your-plant-image" 
              onChange={e => setFormData({...formData, image_url: e.target.value})} 
            />
            
            {/* Stylized Information Tip box */}
            <div className="mt-3 flex items-start gap-2 bg-stone-50 p-3 rounded-xl border border-stone-100">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-4 h-4 text-stone-400 mt-0.5 shrink-0">
                <path strokeLinecap="round" strokeLinejoin="round" d="m11.25 11.25.041-.02a.75.75 0 1 1 1.063 1.06l-.041.02a.75.75 0 0 1-1.064-1.06Zm0 3.559.041-.019a.75.75 0 1 1 1.063 1.06l-.041.02a.75.75 0 0 1-1.064-1.06Zm2.203-9.135a9.747 9.747 0 0 0-3.466 0m-2.208 1.122a9.747 9.747 0 0 0 0 3.466m10.16 0a9.75 9.75 0 0 0 0-3.466m-1.122 10.16a9.75 9.75 0 0 0-3.466 0M3.75 12h16.5" />
              </svg>
              <p className="text-xs text-stone-500 leading-relaxed">
                <span className="font-semibold text-stone-700">Quick Tip:</span> Right-click any plant image hosted online and choose <span className="font-mono text-stone-600 bg-stone-200/50 px-1 py-0.5 rounded">Copy Image Address</span> to link it cleanly.
              </p>
            </div>
          </div>

          {/* Submission Action Button */}
          <button 
            type="submit" 
            className="w-full bg-[#244c40] text-white p-3 rounded-xl font-semibold shadow-md hover:bg-[#1a382f] transition-all duration-200 transform active:scale-[0.99] mt-6 flex items-center justify-center gap-2"
          >
            Publish Listing
          </button>
        </form>

      </div>
    </div>
  );
}