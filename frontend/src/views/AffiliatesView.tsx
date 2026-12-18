import React, { useState, useEffect } from 'react';
import { apiRequest } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Share2, Copy, Check, DollarSign, ShieldAlert, Award } from 'lucide-react';

export const AffiliatesView: React.FC = () => {
  const { user } = useAuth();
  const [affiliateData, setAffiliateData] = useState<any | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (user) {
      apiRequest('/affiliates/me/').then((res) => setAffiliateData(res)).catch(() => {});
    }
  }, [user]);

  const referralCode = affiliateData?.referral_code || 'GEM-2026-TARIRO';
  const referralUrl = `https://gempire.co.zw/?ref=${referralCode}`;

  const handleCopy = () => {
    navigator.clipboard.writeText(referralUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      <div className="border-b border-white/10 pb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center space-x-1.5 text-xs text-brand-400 font-bold uppercase tracking-wider mb-1">
            <Share2 className="w-3.5 h-3.5" />
            <span>Affiliate Partner Network</span>
          </div>
          <h1 className="text-3xl font-display font-extrabold text-white">Ecosystem Referral & Commissions</h1>
          <p className="text-xs text-slate-400 mt-1">
            Earn approved commissions on verified marketplace sales and accommodation bookings.
          </p>
        </div>

        <div className="p-3 bg-purple-500/10 border border-purple-500/30 rounded-xl max-w-xs text-[11px] text-purple-200 flex items-start space-x-2">
          <ShieldAlert className="w-4 h-4 text-purple-400 shrink-0 mt-0.5" />
          <span>Attribution Rule: Clicks do not equal commissions. Only verified, non-self-referred purchases qualify.</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Referral Link & Earnings Card */}
        <div className="lg:col-span-2 space-y-6">
          <div className="glass-card rounded-2xl p-6 space-y-4">
            <h3 className="text-base font-bold text-white font-display">Your Tracking Link & Referral Code</h3>
            <p className="text-xs text-slate-300">
              Share your link across social platforms, creative portfolios, and campaigns. When visitors make verified purchases, commissions are recorded in your ledger.
            </p>

            <div className="flex items-center space-x-2 p-2 rounded-xl bg-black/40 border border-white/10">
              <span className="text-xs font-mono text-brand-300 px-3 truncate flex-1">{referralUrl}</span>
              <button
                onClick={handleCopy}
                className="px-4 py-2 rounded-lg bg-brand-500 text-black font-bold text-xs hover:bg-brand-400 flex items-center space-x-1"
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Copied!' : 'Copy Link'}</span>
              </button>
            </div>

            <div className="grid grid-cols-2 gap-4 pt-4 border-t border-white/5 text-xs">
              <div>
                <span className="text-slate-400 block text-[10px]">Your Referral Code</span>
                <span className="font-mono font-bold text-white text-sm">{referralCode}</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px]">Commission Rate</span>
                <span className="font-bold text-emerald-400 text-sm">5.00% on Qualifying Sales</span>
              </div>
            </div>
          </div>

          {/* Commissions History */}
          <div className="glass-card rounded-2xl p-6 space-y-4">
            <h3 className="text-base font-bold text-white font-display">Commission Earnings Ledger</h3>
            <div className="space-y-2">
              <div className="p-3 bg-white/5 rounded-xl text-xs flex items-center justify-between">
                <div>
                  <h4 className="font-semibold text-white">Order Reference #GFT-7829-ORD</h4>
                  <span className="text-[10px] text-slate-400">G.Empire Obsidian Signature Hoodie (Sale: $65.00)</span>
                </div>
                <div className="text-right">
                  <span className="font-bold text-emerald-400">+$3.25 USD</span>
                  <span className="text-[10px] text-emerald-300 block">Verified & Approved</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Lifetime Earnings Stat */}
        <div className="space-y-6">
          <div className="p-6 rounded-2xl glass-panel border border-brand-500/30 text-center space-y-3">
            <Award className="w-10 h-10 text-brand-400 mx-auto" />
            <div>
              <span className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold block">Total Commission Earned</span>
              <span className="text-3xl font-extrabold text-white font-display">$18.75 <span className="text-xs text-brand-300 font-normal">USD</span></span>
            </div>
            <p className="text-[11px] text-slate-400">Payout threshold: $50.00 USD via EcoCash or Direct Bank Transfer upon Finance verification.</p>
          </div>
        </div>
      </div>
    </div>
  );
};
