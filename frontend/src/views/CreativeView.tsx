import React, { useState, useEffect } from 'react';
import { apiRequest } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { CreativeProfile, CreativeCategory, CastingCall } from '../types';
import {
  Palette,
  Sparkles,
  MapPin,
  Music,
  Camera,
  Film,
  Send,
  CheckCircle2,
  Calendar,
  DollarSign
} from 'lucide-react';

export const CreativeView: React.FC = () => {
  const { user } = useAuth();
  const [categories, setCategories] = useState<CreativeCategory[]>([]);
  const [profiles, setProfiles] = useState<CreativeProfile[]>([]);
  const [castingCalls, setCastingCalls] = useState<CastingCall[]>([]);
  const [activeTab, setActiveTab] = useState<'profiles' | 'auditions'>('profiles');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  // Application modal state
  const [applyCall, setApplyCall] = useState<CastingCall | null>(null);
  const [pitch, setPitch] = useState('');
  const [requestedFee, setRequestedFee] = useState('150.00');
  const [appliedSuccess, setAppliedSuccess] = useState(false);

  useEffect(() => {
    apiRequest<any>('/creative/categories/').then((res) => setCategories(res.results || res)).catch(() => {});
    apiRequest<any>('/creative/profiles/').then((res) => setProfiles(res.results || res)).catch(() => {});
    apiRequest<any>('/creative/casting-calls/').then((res) => setCastingCalls(res.results || res)).catch(() => {});
  }, []);

  const filteredProfiles = selectedCategory
    ? profiles.filter((p) => p.category?.name === selectedCategory)
    : profiles;

  const handleApply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!applyCall) return;

    try {
      await apiRequest(`/creative/casting-calls/${applyCall.id}/apply/`, {
        method: 'POST',
        body: JSON.stringify({ pitch, requested_fee: requestedFee }),
      });
      setAppliedSuccess(true);
      setTimeout(() => {
        setApplyCall(null);
        setAppliedSuccess(false);
        setPitch('');
      }, 2000);
    } catch (err: any) {
      alert(`Application note: ${err.message}`);
    }
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/10 pb-6">
        <div>
          <div className="inline-flex items-center space-x-1.5 text-xs text-brand-400 font-bold uppercase tracking-wider mb-1">
            <Palette className="w-3.5 h-3.5" />
            <span>Creative Community & Talent Development</span>
          </div>
          <h1 className="text-3xl font-display font-extrabold text-white">Talent Directory & Casting Hub</h1>
          <p className="text-xs text-slate-400 mt-1">
            Discover vetted Zimbabwean talent or apply to commercial audition calls.
          </p>
        </div>

        {/* Tab Toggle */}
        <div className="flex p-1 bg-white/5 rounded-xl border border-white/10 self-start md:self-auto">
          <button
            onClick={() => setActiveTab('profiles')}
            className={`px-4 py-2 rounded-lg text-xs font-semibold transition-all ${
              activeTab === 'profiles'
                ? 'bg-brand-500 text-black shadow-glow-gold'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Creative Professionals ({profiles.length})
          </button>
          <button
            onClick={() => setActiveTab('auditions')}
            className={`px-4 py-2 rounded-lg text-xs font-semibold transition-all ${
              activeTab === 'auditions'
                ? 'bg-brand-500 text-black shadow-glow-gold'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Auditions & Casting Calls ({castingCalls.length})
          </button>
        </div>
      </div>

      {activeTab === 'profiles' ? (
        <div className="space-y-6">
          {/* Category Chips */}
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setSelectedCategory(null)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                selectedCategory === null
                  ? 'bg-brand-500/20 text-brand-300 border border-brand-500/40'
                  : 'bg-white/5 text-slate-400 hover:bg-white/10 border border-white/5'
              }`}
            >
              All Categories
            </button>
            {categories.map((c) => (
              <button
                key={c.id}
                onClick={() => setSelectedCategory(c.name)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                  selectedCategory === c.name
                    ? 'bg-brand-500/20 text-brand-300 border border-brand-500/40'
                    : 'bg-white/5 text-slate-400 hover:bg-white/10 border border-white/5'
                }`}
              >
                {c.name}
              </button>
            ))}
          </div>

          {/* Profiles Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredProfiles.map((p) => (
              <div key={p.id} className="glass-card rounded-2xl p-6 flex flex-col justify-between space-y-4">
                <div className="space-y-3">
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="text-xl font-bold text-white font-display">{p.stage_name}</h3>
                      <p className="text-xs text-brand-400 font-semibold">{p.headline}</p>
                    </div>
                    <span className="px-2.5 py-1 rounded-md text-[10px] font-bold bg-white/5 text-slate-300 border border-white/10">
                      {p.category?.name || 'Talent'}
                    </span>
                  </div>

                  <p className="text-xs text-slate-300 leading-relaxed line-clamp-3">{p.biography}</p>

                  {/* Skills tags */}
                  <div className="flex flex-wrap gap-1.5">
                    {p.skills?.map((skill, idx) => (
                      <span key={idx} className="text-[10px] px-2 py-0.5 rounded bg-brand-500/10 text-brand-300 border border-brand-500/20">
                        {skill}
                      </span>
                    ))}
                  </div>

                  {/* Portfolio Showcase */}
                  {p.portfolio_items && p.portfolio_items.length > 0 && (
                    <div className="p-3 bg-black/40 rounded-xl border border-white/5 space-y-1">
                      <span className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider block">Featured Portfolio Item</span>
                      <div className="text-xs font-semibold text-white flex items-center space-x-1.5">
                        <Music className="w-3.5 h-3.5 text-brand-400" />
                        <span className="truncate">{p.portfolio_items[0].title}</span>
                      </div>
                    </div>
                  )}
                </div>

                <div className="pt-3 border-t border-white/5 flex items-center justify-between">
                  <div className="text-xs text-slate-400 flex items-center space-x-1">
                    <MapPin className="w-3.5 h-3.5 text-slate-500" />
                    <span>{p.location_city}</span>
                  </div>
                  <div className="text-sm font-bold text-white">
                    ${p.hourly_rate} <span className="text-xs text-slate-400 font-normal">/ hr</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        /* Auditions & Casting Calls */
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {castingCalls.map((call) => (
            <div key={call.id} className="glass-card rounded-2xl p-6 flex flex-col justify-between space-y-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-purple-500/20 text-purple-300 border border-purple-500/30">
                    {call.category?.name || 'Production'}
                  </span>
                  <span className="text-xs text-slate-400 flex items-center space-x-1">
                    <Calendar className="w-3.5 h-3.5 text-brand-400" />
                    <span>Closes: {new Date(call.deadline).toLocaleDateString()}</span>
                  </span>
                </div>

                <h3 className="text-lg font-bold text-white font-display">{call.title}</h3>
                <p className="text-xs text-slate-300 leading-relaxed">{call.description}</p>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-white/5">
                <div>
                  <span className="text-[10px] text-slate-400 block">Production Budget</span>
                  <span className="text-base font-bold text-emerald-400">${call.budget} {call.currency}</span>
                </div>
                <button
                  onClick={() => setApplyCall(call)}
                  className="px-4 py-2 rounded-xl bg-brand-500 text-black font-bold text-xs hover:bg-brand-400 shadow-glow-gold transition-colors flex items-center space-x-1.5"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Submit Audition Pitch</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Application Pitch Modal */}
      {applyCall && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-lg glass-panel rounded-2xl p-6 border border-brand-500/30 space-y-4">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h3 className="text-lg font-bold text-white font-display">Apply to: {applyCall.title}</h3>
              <button onClick={() => setApplyCall(null)} className="text-slate-400 hover:text-white">✕</button>
            </div>

            {appliedSuccess ? (
              <div className="py-8 text-center space-y-2">
                <CheckCircle2 className="w-12 h-12 text-emerald-400 mx-auto" />
                <h4 className="text-base font-bold text-white">Audition Pitch Submitted!</h4>
                <p className="text-xs text-slate-400">The project organizers will review your portfolio.</p>
              </div>
            ) : (
              <form onSubmit={handleApply} className="space-y-4 text-xs">
                <div>
                  <label className="text-slate-300 block mb-1 font-medium">Your Pitch & Experience</label>
                  <textarea
                    rows={4}
                    required
                    value={pitch}
                    onChange={(e) => setPitch(e.target.value)}
                    placeholder="Describe your background and what you bring to this production..."
                    className="w-full p-3 rounded-xl bg-black/40 border border-white/10 text-white outline-none focus:border-brand-500"
                  />
                </div>

                <div>
                  <label className="text-slate-300 block mb-1 font-medium">Requested Compensation (USD)</label>
                  <input
                    type="number"
                    required
                    value={requestedFee}
                    onChange={(e) => setRequestedFee(e.target.value)}
                    className="w-full p-2.5 rounded-xl bg-black/40 border border-white/10 text-white outline-none focus:border-brand-500"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-3 rounded-xl bg-brand-500 text-black font-bold text-xs uppercase tracking-wider hover:bg-brand-400 shadow-glow-gold transition-colors"
                >
                  Confirm Audition Application
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
