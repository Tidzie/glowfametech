import React, { useState, useEffect } from 'react';
import { apiRequest } from '../services/api';
import { SeedingCampaign } from '../types';
import { Coins, ShieldAlert, HeartHandshake, CheckCircle2 } from 'lucide-react';

export const SeedingView: React.FC = () => {
  const [campaigns, setCampaigns] = useState<SeedingCampaign[]>([]);
  const [supportCampaign, setSupportCampaign] = useState<SeedingCampaign | null>(null);
  const [pledgeAmount, setPledgeAmount] = useState('50.00');
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [pledgeSuccess, setPledgeSuccess] = useState(false);

  useEffect(() => {
    apiRequest<any>('/seeding/campaigns/').then((res) => setCampaigns(res.results || res)).catch(() => {});
  }, []);

  const handlePledge = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supportCampaign) return;

    try {
      await apiRequest('/seeding/pledges/', {
        method: 'POST',
        body: JSON.stringify({
          campaign: supportCampaign.id,
          amount: pledgeAmount,
          is_anonymous: isAnonymous,
        }),
      });
      setPledgeSuccess(true);
      setTimeout(() => {
        setSupportCampaign(null);
        setPledgeSuccess(false);
      }, 2000);
    } catch (err: any) {
      alert(`Pledge note: ${err.message}`);
    }
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      <div className="border-b border-white/10 pb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center space-x-1.5 text-xs text-amber-400 font-bold uppercase tracking-wider mb-1">
            <Coins className="w-3.5 h-3.5" />
            <span>Community Seeding & Project Patronage</span>
          </div>
          <h1 className="text-3xl font-display font-extrabold text-white">Project Seeding & Patron Support</h1>
          <p className="text-xs text-slate-400 mt-1">
            Empower creative and commercial projects through transparent pledges. Pledges are distinct from verified receipts.
          </p>
        </div>

        {/* Compliance Notice */}
        <div className="p-3 bg-amber-500/10 border border-amber-500/30 rounded-xl max-w-xs text-[11px] text-amber-200 flex items-start space-x-2">
          <ShieldAlert className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
          <span>Notice: Community funding does not imply securities, shares, or promised financial returns.</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {campaigns.map((camp) => (
          <div key={camp.id} className="glass-card rounded-2xl p-6 space-y-5">
            <div className="space-y-2">
              <span className="text-[10px] font-bold uppercase tracking-wider text-amber-400">
                Project: {camp.project_title}
              </span>
              <h3 className="text-xl font-bold text-white font-display">{camp.title}</h3>
              <p className="text-xs text-slate-300 leading-relaxed">{camp.pitch}</p>
            </div>

            {/* Transparent Financial Counters */}
            <div className="p-4 bg-black/40 rounded-xl border border-white/5 space-y-3">
              <div className="flex justify-between items-baseline">
                <div>
                  <span className="text-2xl font-bold font-display text-white">${camp.amount_verified}</span>
                  <span className="text-xs text-slate-400 ml-1.5">verified received</span>
                </div>
                <div className="text-right">
                  <span className="text-xs font-semibold text-amber-400">{camp.percent_funded}% funded</span>
                  <span className="text-[10px] text-slate-500 block">Goal: ${camp.funding_goal} USD</span>
                </div>
              </div>

              <div className="w-full h-2.5 rounded-full bg-white/10 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-amber-500 to-brand-400 rounded-full"
                  style={{ width: `${Math.min(100, camp.percent_funded)}%` }}
                />
              </div>

              <div className="flex justify-between text-xs text-slate-400 pt-1">
                <span>Pledges Promised: <strong className="text-white">${camp.amount_pledged}</strong></span>
                <span>{camp.pledges_count} Community Patrons</span>
              </div>
            </div>

            <div className="text-xs text-slate-400">
              <span className="font-semibold text-slate-300 block mb-0.5">Intended Use of Funds:</span>
              <p className="line-clamp-2">{camp.intended_use_of_funds}</p>
            </div>

            <button
              onClick={() => setSupportCampaign(camp)}
              className="w-full py-3 rounded-xl bg-amber-500 text-black font-bold text-xs uppercase tracking-wider hover:bg-amber-400 shadow-glow-gold transition-colors flex items-center justify-center space-x-1.5"
            >
              <HeartHandshake className="w-4 h-4" />
              <span>Pledge Support for Initiative</span>
            </button>
          </div>
        ))}
      </div>

      {/* Support Pledge Modal */}
      {supportCampaign && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md glass-panel rounded-2xl p-6 border border-amber-500/30 space-y-4">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h3 className="text-lg font-bold text-white font-display">Pledge: {supportCampaign.title}</h3>
              <button onClick={() => setSupportCampaign(null)} className="text-slate-400 hover:text-white">✕</button>
            </div>

            {pledgeSuccess ? (
              <div className="py-8 text-center space-y-2">
                <CheckCircle2 className="w-12 h-12 text-emerald-400 mx-auto" />
                <h4 className="text-base font-bold text-white">Pledge Recorded in Ledger!</h4>
                <p className="text-xs text-slate-400">Thank you for supporting community creative development.</p>
              </div>
            ) : (
              <form onSubmit={handlePledge} className="space-y-4 text-xs">
                <div>
                  <label className="text-slate-300 block mb-1 font-medium">Pledge Amount (USD)</label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={pledgeAmount}
                    onChange={(e) => setPledgeAmount(e.target.value)}
                    className="w-full p-2.5 rounded-xl bg-black/40 border border-white/10 text-white outline-none focus:border-amber-500 text-lg font-bold"
                  />
                </div>

                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    id="anon"
                    checked={isAnonymous}
                    onChange={(e) => setIsAnonymous(e.target.checked)}
                    className="rounded bg-black/40 border-white/10 text-amber-500"
                  />
                  <label htmlFor="anon" className="text-slate-400 text-xs">Make my patron contribution anonymous</label>
                </div>

                <div className="p-3 bg-white/5 rounded-xl text-xs space-y-1">
                  <span className="text-slate-400 block text-[10px] font-semibold uppercase tracking-wider">Patron Recognition</span>
                  <p className="text-white">{supportCampaign.participant_benefits_note}</p>
                </div>

                <button
                  type="submit"
                  className="w-full py-3 rounded-xl bg-amber-500 text-black font-bold text-xs uppercase tracking-wider hover:bg-amber-400 shadow-glow-gold transition-colors"
                >
                  Confirm Community Pledge
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
