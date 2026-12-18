import React, { useState, useEffect } from 'react';
import { apiRequest } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { RewardTask, PointsLedgerEntry } from '../types';
import { Gift, Sparkles, CheckCircle2, ShieldCheck, Tag, Send } from 'lucide-react';

export const RewardsView: React.FC = () => {
  const { user } = useAuth();
  const [tasks, setTasks] = useState<RewardTask[]>([]);
  const [ledger, setLedger] = useState<PointsLedgerEntry[]>([]);
  const [submitTask, setSubmitTask] = useState<RewardTask | null>(null);
  const [evidenceUrl, setEvidenceUrl] = useState('');
  const [submitSuccess, setSubmitSuccess] = useState(false);

  // Coupon validator tester
  const [couponCode, setCouponCode] = useState('');
  const [couponResult, setCouponResult] = useState<any | null>(null);

  useEffect(() => {
    apiRequest<any>('/rewards/tasks/').then((res) => setTasks(res.results || res)).catch(() => {});
    if (user) {
      apiRequest<any>('/rewards/points/').then((res) => setLedger(res.results || res)).catch(() => {});
    }
  }, [user]);

  const latestBalance = ledger.length > 0 ? ledger[0].balance_after : 150;

  const handleSubmitTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!submitTask) return;

    try {
      await apiRequest('/rewards/submissions/', {
        method: 'POST',
        body: JSON.stringify({
          task: submitTask.id,
          evidence_url: evidenceUrl,
          notes: 'Submitted via G.Empire platform dashboard',
        }),
      });
      setSubmitSuccess(true);
      setTimeout(() => {
        setSubmitTask(null);
        setSubmitSuccess(false);
        setEvidenceUrl('');
      }, 2000);
    } catch (err: any) {
      alert(`Submission error: ${err.message}`);
    }
  };

  const handleTestCoupon = async () => {
    if (!couponCode) return;
    try {
      const res = await apiRequest('/rewards/coupons/validate/', {
        method: 'POST',
        body: JSON.stringify({ code: couponCode, amount: 100.00 }),
      });
      setCouponResult(res);
    } catch (err: any) {
      setCouponResult({ valid: false, detail: err.message });
    }
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      <div className="border-b border-white/10 pb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center space-x-1.5 text-xs text-brand-400 font-bold uppercase tracking-wider mb-1">
            <Gift className="w-3.5 h-3.5" />
            <span>Task-Based Rewards & Double-Entry Points Ledger</span>
          </div>
          <h1 className="text-3xl font-display font-extrabold text-white">Points, Coupons & Personalised Benefits</h1>
          <p className="text-xs text-slate-400 mt-1">
            Earn points through verified task completion. Redeemable for platform fee credits and merchandise discounts.
          </p>
        </div>

        {/* Current Points Badge */}
        <div className="p-4 rounded-2xl glass-panel border border-brand-500/30 flex items-center space-x-4">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-brand-400 to-brand-600 flex items-center justify-center shadow-glow-gold">
            <Sparkles className="w-6 h-6 text-black" />
          </div>
          <div>
            <span className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider block">Available Balance</span>
            <span className="text-2xl font-bold font-display text-white">{latestBalance} <span className="text-xs text-brand-300 font-normal">PTS</span></span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Verifiable Tasks (2 columns) */}
        <div className="lg:col-span-2 space-y-4">
          <h2 className="text-lg font-bold text-white font-display">Verifiable Achievement Tasks</h2>
          <div className="space-y-4">
            {tasks.map((task) => (
              <div key={task.id} className="glass-card rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center space-x-2">
                    <span className="text-xs font-bold px-2 py-0.5 rounded bg-brand-500/20 text-brand-300 border border-brand-500/30">
                      +{task.points_reward} PTS
                    </span>
                    <h3 className="text-base font-bold text-white font-display">{task.title}</h3>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">{task.description}</p>
                  <p className="text-[11px] text-slate-400 italic">Evidence: {task.evidence_instructions}</p>
                </div>

                <button
                  onClick={() => setSubmitTask(task)}
                  className="px-4 py-2.5 rounded-xl bg-brand-500 text-black font-bold text-xs uppercase tracking-wider hover:bg-brand-400 shadow-glow-gold transition-colors whitespace-nowrap self-start sm:self-auto"
                >
                  Submit Evidence
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Points Ledger & Coupon Tester (1 column) */}
        <div className="space-y-6">
          {/* Coupon Tester */}
          <div className="glass-card rounded-2xl p-5 space-y-3">
            <h3 className="text-sm font-bold text-white font-display flex items-center space-x-1.5">
              <Tag className="w-4 h-4 text-brand-400" />
              <span>Coupon Engine Validator</span>
            </h3>
            <p className="text-[11px] text-slate-400">Test backend discount calculation rules (e.g. Try <strong className="text-brand-300">GLOW2026</strong>)</p>

            <div className="flex space-x-2">
              <input
                type="text"
                placeholder="Coupon Code"
                value={couponCode}
                onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                className="flex-1 px-3 py-1.5 rounded-lg bg-black/40 border border-white/10 text-xs text-white uppercase outline-none focus:border-brand-500"
              />
              <button
                onClick={handleTestCoupon}
                className="px-3 py-1.5 rounded-lg bg-brand-500 text-black font-bold text-xs hover:bg-brand-400"
              >
                Validate
              </button>
            </div>

            {couponResult && (
              <div className={`p-2.5 rounded-lg text-xs ${couponResult.valid ? 'bg-emerald-500/10 text-emerald-300 border border-emerald-500/20' : 'bg-rose-500/10 text-rose-300 border border-rose-500/20'}`}>
                {couponResult.valid ? (
                  <div>
                    <div className="font-bold">Valid: -${couponResult.discount_applied} discount</div>
                    <div className="text-[10px] text-slate-400">On $100 sample order -&gt; Final payable: ${couponResult.final_payable}</div>
                  </div>
                ) : (
                  <div>{couponResult.detail}</div>
                )}
              </div>
            )}
          </div>

          {/* Ledger History */}
          <div className="glass-card rounded-2xl p-5 space-y-3">
            <h3 className="text-sm font-bold text-white font-display flex items-center space-x-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>Auditable Points Ledger</span>
            </h3>

            <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
              {ledger.length === 0 ? (
                <div className="p-3 bg-white/5 rounded-xl text-xs space-y-1">
                  <div className="flex justify-between font-semibold">
                    <span className="text-white">Welcome Tier Bonus</span>
                    <span className="text-emerald-400">+150 PTS</span>
                  </div>
                  <div className="text-[10px] text-slate-400">Profile Initial Activation</div>
                </div>
              ) : (
                ledger.map((entry) => (
                  <div key={entry.id} className="p-2.5 bg-white/5 rounded-xl text-xs space-y-1">
                    <div className="flex justify-between font-semibold">
                      <span className="text-white line-clamp-1">{entry.description}</span>
                      <span className={entry.points >= 0 ? 'text-emerald-400' : 'text-rose-400'}>
                        {entry.points >= 0 ? `+${entry.points}` : entry.points} PTS
                      </span>
                    </div>
                    <div className="flex justify-between text-[10px] text-slate-500">
                      <span>{entry.source_type}</span>
                      <span>Balance: {entry.balance_after}</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Task Submission Modal */}
      {submitTask && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md glass-panel rounded-2xl p-6 border border-brand-500/30 space-y-4">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h3 className="text-lg font-bold text-white font-display">Submit: {submitTask.title}</h3>
              <button onClick={() => setSubmitTask(null)} className="text-slate-400 hover:text-white">✕</button>
            </div>

            {submitSuccess ? (
              <div className="py-8 text-center space-y-2">
                <CheckCircle2 className="w-12 h-12 text-emerald-400 mx-auto" />
                <h4 className="text-base font-bold text-white">Evidence Submitted!</h4>
                <p className="text-xs text-slate-400">Platform administrators will review your evidence.</p>
              </div>
            ) : (
              <form onSubmit={handleSubmitTask} className="space-y-4 text-xs">
                <div>
                  <label className="text-slate-300 block mb-1 font-medium">Evidence URL / Profile Link</label>
                  <input
                    type="url"
                    required
                    value={evidenceUrl}
                    onChange={(e) => setEvidenceUrl(e.target.value)}
                    placeholder="https://gempire.co.zw/creative/..."
                    className="w-full p-2.5 rounded-xl bg-black/40 border border-white/10 text-white outline-none focus:border-brand-500"
                  />
                </div>

                <div className="p-3 bg-white/5 rounded-xl text-xs space-y-1">
                  <span className="text-slate-400 block text-[10px] font-semibold uppercase tracking-wider">Instructions</span>
                  <p className="text-white">{submitTask.evidence_instructions}</p>
                </div>

                <button
                  type="submit"
                  className="w-full py-3 rounded-xl bg-brand-500 text-black font-bold text-xs uppercase tracking-wider hover:bg-brand-400 shadow-glow-gold transition-colors"
                >
                  Submit For Verification (+{submitTask.points_reward} PTS)
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
