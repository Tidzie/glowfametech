import React from 'react';
import { Sparkles, ShieldCheck } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="border-t border-white/10 bg-[#06090F] text-slate-400 text-xs py-12 mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          <div className="space-y-3">
            <div className="flex items-center space-x-2">
              <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-brand-400 to-brand-600 flex items-center justify-center">
                <Sparkles className="w-4 h-4 text-black" />
              </div>
              <span className="font-display font-bold text-base gold-gradient-text">G.EMPIRE</span>
            </div>
            <p className="text-slate-400 leading-relaxed text-xs">
              Integrated Creative-Commerce & Business Ecosystem by GlowFameTech (GFT). Connecting people, talent, commerce, funding, and accommodation.
            </p>
          </div>

          <div>
            <h4 className="font-semibold text-slate-200 uppercase tracking-wider mb-3 text-[11px]">Ecosystem Hubs</h4>
            <ul className="space-y-2">
              <li><a href="/creative" className="hover:text-brand-300 transition-colors">Creative Talent Directory</a></li>
              <li><a href="/business" className="hover:text-brand-300 transition-colors">Brand Collaboration Briefs</a></li>
              <li><a href="/marketplace" className="hover:text-brand-300 transition-colors">Marketplace & Concept Stores</a></li>
              <li><a href="/city-grid" className="hover:text-brand-300 transition-colors">City Grid Accommodations</a></li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold text-slate-200 uppercase tracking-wider mb-3 text-[11px]">Community & Growth</h4>
            <ul className="space-y-2">
              <li><a href="/seeding" className="hover:text-brand-300 transition-colors">Seeding & Project Funding</a></li>
              <li><a href="/rewards" className="hover:text-brand-300 transition-colors">Task Rewards & Points Ledger</a></li>
              <li><a href="/affiliates" className="hover:text-brand-300 transition-colors">Affiliate Partner Network</a></li>
              <li><a href="/projects" className="hover:text-brand-300 transition-colors">Collaboration Workspaces</a></li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold text-slate-200 uppercase tracking-wider mb-3 text-[11px]">Governance & Compliance</h4>
            <div className="p-3 rounded-xl bg-white/5 border border-white/10 space-y-2">
              <div className="flex items-center space-x-1.5 text-emerald-400 font-medium">
                <ShieldCheck className="w-4 h-4" />
                <span>Zimbabwe Compliance Gate</span>
              </div>
              <p className="text-[11px] text-slate-400">
                Operating under the Cyber and Data Protection Act [Chapter 12:07]. Deterministic audit trails and strict financial ledger boundaries.
              </p>
            </div>
          </div>
        </div>

        <div className="border-t border-white/5 pt-6 flex flex-col sm:flex-row items-center justify-between text-slate-500 text-[11px]">
          <p>© 2026 GlowFameTech (GFT). All rights reserved. G.Empire Platform v1.0.</p>
          <p className="mt-2 sm:mt-0">Primary Market: Zimbabwe | Future Market: International</p>
        </div>
      </div>
    </footer>
  );
};
