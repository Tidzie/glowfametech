import React, { useState, useEffect } from 'react';
import { apiRequest } from '../services/api';
import { BusinessProfile, CollaborationBrief } from '../types';
import { Briefcase, CheckCircle2, Building, DollarSign, Calendar, Send } from 'lucide-react';

export const BusinessView: React.FC = () => {
  const [businesses, setBusinesses] = useState<BusinessProfile[]>([]);
  const [briefs, setBriefs] = useState<CollaborationBrief[]>([]);
  const [selectedBrief, setSelectedBrief] = useState<CollaborationBrief | null>(null);
  const [pitch, setPitch] = useState('');
  const [proposedRate, setProposedRate] = useState('250.00');
  const [submittedSuccess, setSubmittedSuccess] = useState(false);

  useEffect(() => {
    apiRequest<any>('/businesses/profiles/').then((res) => setBusinesses(res.results || res)).catch(() => {});
    apiRequest<any>('/businesses/briefs/').then((res) => setBriefs(res.results || res)).catch(() => {});
  }, []);

  const handleApplyBrief = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedBrief) return;

    try {
      await apiRequest(`/businesses/briefs/${selectedBrief.id}/apply/`, {
        method: 'POST',
        body: JSON.stringify({ pitch, proposed_rate: proposedRate }),
      });
      setSubmittedSuccess(true);
      setTimeout(() => {
        setSelectedBrief(null);
        setSubmittedSuccess(false);
        setPitch('');
      }, 2000);
    } catch (err: any) {
      alert(`Proposal note: ${err.message}`);
    }
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      <div className="border-b border-white/10 pb-6">
        <div className="inline-flex items-center space-x-1.5 text-xs text-amber-400 font-bold uppercase tracking-wider mb-1">
          <Briefcase className="w-3.5 h-3.5" />
          <span>Brand & Enterprise Collaboration</span>
        </div>
        <h1 className="text-3xl font-display font-extrabold text-white">Commercial Partnerships & Briefs</h1>
        <p className="text-xs text-slate-400 mt-1">
          Verified Zimbabwean businesses publishing production briefs and recruiting creative talent.
        </p>
      </div>

      {/* Verified Businesses Grid */}
      <section className="space-y-4">
        <h2 className="text-lg font-bold text-white font-display">Verified Enterprise Brands</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {businesses.map((biz) => (
            <div key={biz.id} className="glass-card rounded-2xl p-6 space-y-4">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="text-lg font-bold text-white font-display">{biz.company_name}</h3>
                  <span className="text-xs text-amber-400 font-medium">{biz.industry_category}</span>
                </div>
                {biz.is_verified && (
                  <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                    <CheckCircle2 className="w-3 h-3" />
                    <span>Verified</span>
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-300 leading-relaxed line-clamp-2">{biz.description}</p>
              <div className="pt-3 border-t border-white/5 flex items-center justify-between text-xs text-slate-400">
                <span>{biz.city}, {biz.country}</span>
                <span className="text-brand-300 font-semibold">{biz.briefs_count} Active Briefs</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Open Collaboration Briefs */}
      <section className="space-y-4">
        <h2 className="text-lg font-bold text-white font-display">Active Collaboration Briefs ({briefs.length})</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {briefs.map((brief) => (
            <div key={brief.id} className="glass-card rounded-2xl p-6 flex flex-col justify-between space-y-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-amber-400">{brief.business_name}</span>
                  <span className="text-slate-400 flex items-center space-x-1">
                    <Calendar className="w-3.5 h-3.5 text-slate-500" />
                    <span>Deadline: {new Date(brief.deadline).toLocaleDateString()}</span>
                  </span>
                </div>
                <h3 className="text-lg font-bold text-white font-display">{brief.title}</h3>
                <p className="text-xs text-slate-300 leading-relaxed">{brief.description}</p>
              </div>

              <div className="pt-3 border-t border-white/5 flex items-center justify-between">
                <div>
                  <span className="text-[10px] text-slate-400 block">Campaign Budget</span>
                  <span className="text-base font-bold text-emerald-400">${brief.budget} {brief.currency}</span>
                </div>
                <button
                  onClick={() => setSelectedBrief(brief)}
                  className="px-4 py-2 rounded-xl bg-amber-500 text-black font-bold text-xs hover:bg-amber-400 shadow-glow-gold transition-colors flex items-center space-x-1.5"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Submit Campaign Proposal</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Proposal Modal */}
      {selectedBrief && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-lg glass-panel rounded-2xl p-6 border border-amber-500/30 space-y-4">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h3 className="text-lg font-bold text-white font-display">Proposal for: {selectedBrief.title}</h3>
              <button onClick={() => setSelectedBrief(null)} className="text-slate-400 hover:text-white">✕</button>
            </div>

            {submittedSuccess ? (
              <div className="py-8 text-center space-y-2">
                <CheckCircle2 className="w-12 h-12 text-emerald-400 mx-auto" />
                <h4 className="text-base font-bold text-white">Proposal Transmitted!</h4>
                <p className="text-xs text-slate-400">The brand team will review your proposal in the workspace.</p>
              </div>
            ) : (
              <form onSubmit={handleApplyBrief} className="space-y-4 text-xs">
                <div>
                  <label className="text-slate-300 block mb-1 font-medium">Concept & Delivery Plan</label>
                  <textarea
                    rows={4}
                    required
                    value={pitch}
                    onChange={(e) => setPitch(e.target.value)}
                    placeholder="Outline your creative execution strategy, timeline, and reference samples..."
                    className="w-full p-3 rounded-xl bg-black/40 border border-white/10 text-white outline-none focus:border-amber-500"
                  />
                </div>

                <div>
                  <label className="text-slate-300 block mb-1 font-medium">Proposed Fee (USD)</label>
                  <input
                    type="number"
                    required
                    value={proposedRate}
                    onChange={(e) => setProposedRate(e.target.value)}
                    className="w-full p-2.5 rounded-xl bg-black/40 border border-white/10 text-white outline-none focus:border-amber-500"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-3 rounded-xl bg-amber-500 text-black font-bold text-xs uppercase tracking-wider hover:bg-amber-400 shadow-glow-gold transition-colors"
                >
                  Transmit Commercial Proposal
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
