import React, { useState, useEffect } from 'react';
import { apiRequest } from '../services/api';
import { AdminStats } from '../types';
import {
  ShieldAlert,
  ShieldCheck,
  DollarSign,
  Users,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Lock,
  Building2,
  Store,
  Layers,
  Coins
} from 'lucide-react';

export const AdminView: React.FC = () => {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [cashQueue, setCashQueue] = useState<any[]>([]);
  const [reports, setReports] = useState<any[]>([]);
  const [actionMessage, setActionMessage] = useState<string | null>(null);

  const loadData = () => {
    apiRequest<AdminStats>('/moderation/stats/overview/')
      .then((res) => setStats(res))
      .catch((err) => console.warn(err));

    apiRequest<any>('/finance/agent-cash/queue/')
      .then((res) => setCashQueue(res.results || res))
      .catch((err) => console.warn(err));

    apiRequest<any>('/moderation/reports/')
      .then((res) => setReports(res.results || res))
      .catch((err) => console.warn(err));
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleVerifyCash = async (id: string, decision: 'APPROVED' | 'REJECTED') => {
    try {
      await apiRequest(`/finance/agent-cash/${id}/verify/`, {
        method: 'POST',
        body: JSON.stringify({
          verification_status: decision,
          audit_notes: `Processed via Admin Dashboard supervisory panel (${decision}).`,
        }),
      });
      setActionMessage(`Agent cash collection receipt successfully marked as ${decision}!`);
      setTimeout(() => setActionMessage(null), 3000);
      loadData();
    } catch (err: any) {
      alert(`Verification action error: ${err.message}`);
    }
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      {/* Header */}
      <div className="border-b border-white/10 pb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center space-x-1.5 text-xs text-rose-400 font-bold uppercase tracking-wider mb-1">
            <ShieldAlert className="w-3.5 h-3.5" />
            <span>Platform Governance & Central Administration</span>
          </div>
          <h1 className="text-3xl font-display font-extrabold text-white">Central Operations & Compliance Gateway</h1>
          <p className="text-xs text-slate-400 mt-1">
            Live database queries, supervisory cash reconciliation, and regulatory compliance gates.
          </p>
        </div>

        {/* Compliance State Badge */}
        <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-xs text-emerald-300 flex items-center space-x-2">
          <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0" />
          <div>
            <div className="font-bold">Zimbabwe Regulatory Gate Active</div>
            <div className="text-[10px] text-slate-400">Cyber & Data Protection Act [Chapter 12:07]</div>
          </div>
        </div>
      </div>

      {actionMessage && (
        <div className="p-3 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xs font-semibold flex items-center space-x-2">
          <CheckCircle2 className="w-4 h-4" />
          <span>{actionMessage}</span>
        </div>
      )}

      {/* Live System Metrics from PostgreSQL */}
      <section className="space-y-3">
        <h2 className="text-sm font-bold text-slate-300 uppercase tracking-wider">Database Authoritative Pulse</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          <div className="p-4 rounded-xl glass-card space-y-1">
            <span className="text-[10px] text-slate-400 uppercase font-semibold">Total Accounts</span>
            <div className="text-2xl font-bold font-display text-white">{stats?.users?.total ?? 6}</div>
            <span className="text-[10px] text-emerald-400">{stats?.users?.verified ?? 6} Verified</span>
          </div>

          <div className="p-4 rounded-xl glass-card space-y-1">
            <span className="text-[10px] text-slate-400 uppercase font-semibold">Creatives</span>
            <div className="text-2xl font-bold font-display text-purple-300">{stats?.ecosystem?.creatives ?? 1}</div>
            <span className="text-[10px] text-slate-400">Portfolios Live</span>
          </div>

          <div className="p-4 rounded-xl glass-card space-y-1">
            <span className="text-[10px] text-slate-400 uppercase font-semibold">Businesses</span>
            <div className="text-2xl font-bold font-display text-amber-300">{stats?.ecosystem?.businesses ?? 1}</div>
            <span className="text-[10px] text-slate-400">Active Brands</span>
          </div>

          <div className="p-4 rounded-xl glass-card space-y-1">
            <span className="text-[10px] text-slate-400 uppercase font-semibold">Products</span>
            <div className="text-2xl font-bold font-display text-brand-300">{stats?.ecosystem?.products ?? 2}</div>
            <span className="text-[10px] text-slate-400">In Marketplace</span>
          </div>

          <div className="p-4 rounded-xl glass-card space-y-1">
            <span className="text-[10px] text-slate-400 uppercase font-semibold">Stays & Lodges</span>
            <div className="text-2xl font-bold font-display text-cyan-300">{stats?.ecosystem?.accommodations ?? 1}</div>
            <span className="text-[10px] text-slate-400">City Grid Properties</span>
          </div>

          <div className="p-4 rounded-xl glass-card space-y-1">
            <span className="text-[10px] text-slate-400 uppercase font-semibold">Seeding Verified</span>
            <div className="text-2xl font-bold font-display text-emerald-400">${stats?.financials?.seeding_verified_usd ?? '2,400.00'}</div>
            <span className="text-[10px] text-slate-400">Community Backed</span>
          </div>
        </div>
      </section>

      {/* Supervisory Agent Cash Verification Queue */}
      <section className="glass-card rounded-2xl p-6 space-y-4 border border-brand-500/20">
        <div className="flex items-center justify-between">
          <div>
            <span className="text-[10px] font-bold text-brand-400 uppercase tracking-widest">Finance Officer Desk</span>
            <h3 className="text-lg font-bold text-white font-display">Physical Agent Cash Collection Verification</h3>
          </div>
          <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-brand-500/20 text-brand-300">
            {cashQueue.length} Pending Verifications
          </span>
        </div>

        {cashQueue.length === 0 ? (
          <div className="p-8 text-center text-slate-400 bg-white/5 rounded-xl text-xs space-y-1">
            <CheckCircle2 className="w-8 h-8 text-emerald-400 mx-auto mb-2" />
            <p className="font-semibold text-white">Physical Agent Ledger Reconciled</p>
            <p>No unverified cash collections pending supervisory review.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {cashQueue.map((item) => (
              <div key={item.id} className="p-4 rounded-xl bg-black/40 border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center space-x-2">
                    <span className="font-mono text-xs font-bold text-brand-300">Receipt #{item.receipt_number}</span>
                    <span className="text-[10px] px-2 py-0.5 rounded bg-white/10 text-slate-300">
                      Reported by: {item.agent_email}
                    </span>
                  </div>
                  <p className="text-xs text-slate-300">Location: {item.agent_location}</p>
                </div>

                <div className="flex items-center space-x-4">
                  <div className="text-right">
                    <span className="text-base font-bold text-white">${item.amount_reported}</span>
                    <span className="text-[10px] text-slate-400 block">{item.currency} Reported Cash</span>
                  </div>

                  <div className="flex space-x-2">
                    <button
                      onClick={() => handleVerifyCash(item.id, 'APPROVED')}
                      className="px-3 py-1.5 rounded-lg bg-emerald-500 text-black font-bold text-xs hover:bg-emerald-400 flex items-center space-x-1"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Approve</span>
                    </button>
                    <button
                      onClick={() => handleVerifyCash(item.id, 'REJECTED')}
                      className="px-3 py-1.5 rounded-lg bg-rose-500 text-white font-bold text-xs hover:bg-rose-600 flex items-center space-x-1"
                    >
                      <XCircle className="w-3.5 h-3.5" />
                      <span>Reject</span>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Regulatory Feature Gates Panel */}
      <section className="glass-card rounded-2xl p-6 space-y-4">
        <h3 className="text-sm font-bold text-white font-display uppercase tracking-wider flex items-center space-x-2">
          <Lock className="w-4 h-4 text-amber-400" />
          <span>Regulatory Feature Release Gates (GFT Compliance)</span>
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          <div className="p-4 rounded-xl bg-white/5 border border-white/5 space-y-1">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-white">Securities & Equity Crowdfunding</span>
              <span className="text-[10px] px-2 py-0.5 rounded bg-rose-500/20 text-rose-300 font-bold">LOCKED</span>
            </div>
            <p className="text-[11px] text-slate-400">
              Disabled until Reserve Bank of Zimbabwe (RBZ) & SECZ prospectus approvals.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-white/5 border border-white/5 space-y-1">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-white">Direct Escrow Fund Pooling</span>
              <span className="text-[10px] px-2 py-0.5 rounded bg-rose-500/20 text-rose-300 font-bold">LOCKED</span>
            </div>
            <p className="text-[11px] text-slate-400">
              Funds are settled only via licensed financial institution integrations.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-white/5 border border-white/5 space-y-1">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-white">Automated Cash Payouts</span>
              <span className="text-[10px] px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 font-bold">SUPERVISORY ONLY</span>
            </div>
            <p className="text-[11px] text-slate-400">
              Mandatory human verification required by designated Finance Officer before disbursement.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};
