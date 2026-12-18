import React, { useState } from 'react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../services/api';
import { X, Trash2, Tag, CheckCircle2, AlertCircle, ShoppingBag } from 'lucide-react';

export const CartDrawer: React.FC = () => {
  const { items, removeFromCart, clearCart, totalPrice, isOpen, setIsOpen } = useCart();
  const { user } = useAuth();

  const [couponCode, setCouponCode] = useState('');
  const [discountAmount, setDiscountAmount] = useState(0);
  const [couponSuccessMsg, setCouponSuccessMsg] = useState('');
  const [couponErrorMsg, setCouponErrorMsg] = useState('');
  const [paymentChannel, setPaymentChannel] = useState('ECOCASH');
  const [shippingCity, setShippingCity] = useState('Harare');
  const [shippingAddress, setShippingAddress] = useState('12 Samora Machel Avenue');
  const [phone, setPhone] = useState('+263 77 123 4567');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [orderComplete, setOrderComplete] = useState<any | null>(null);

  if (!isOpen) return null;

  const handleApplyCoupon = async () => {
    setCouponErrorMsg('');
    setCouponSuccessMsg('');
    if (!couponCode.trim()) return;

    try {
      const res = await apiRequest<any>('/rewards/coupons/validate/', {
        method: 'POST',
        body: JSON.stringify({ code: couponCode, amount: totalPrice }),
      });
      setDiscountAmount(parseFloat(res.discount_applied));
      setCouponSuccessMsg(`Coupon applied: -$${res.discount_applied}`);
    } catch (err: any) {
      setCouponErrorMsg(err.message || 'Invalid coupon');
      setDiscountAmount(0);
    }
  };

  const finalPayable = Math.max(0, totalPrice - discountAmount);

  const handleCheckout = async () => {
    if (!user) {
      alert('Please select a test persona or sign in first.');
      return;
    }
    if (items.length === 0) return;

    setIsSubmitting(true);
    try {
      const payload = {
        items: items.map((i) => ({
          product_id: i.product.id,
          quantity: i.quantity,
        })),
        shipping_address: { city: shippingCity, street: shippingAddress },
        contact_phone: phone,
      };

      const order = await apiRequest<any>('/marketplace/checkout/', {
        method: 'POST',
        body: JSON.stringify(payload),
      });

      setOrderComplete(order);
      clearCart();
    } catch (err: any) {
      alert(`Checkout failed: ${err.message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-black/60 backdrop-blur-sm flex justify-end">
      <div className="w-full max-w-md bg-[#0D1322] border-l border-white/10 h-full flex flex-col shadow-2xl p-6 overflow-y-auto">
        <div className="flex items-center justify-between pb-4 border-b border-white/10">
          <div className="flex items-center space-x-2">
            <ShoppingBag className="w-5 h-5 text-brand-400" />
            <h3 className="text-base font-bold text-white">Your Cart ({items.length})</h3>
          </div>
          <button
            onClick={() => {
              setIsOpen(false);
              setOrderComplete(null);
            }}
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-white/10"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {orderComplete ? (
          <div className="py-12 text-center space-y-4">
            <div className="w-16 h-16 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h4 className="text-lg font-bold text-white">Order Confirmed!</h4>
            <p className="text-xs text-slate-400 max-w-xs mx-auto">
              Order reference <span className="font-mono text-brand-300 font-bold">{orderComplete.id?.slice(0, 8)}</span> has been securely recorded in the ledger.
            </p>
            <div className="p-3 bg-white/5 rounded-xl text-xs text-left space-y-1">
              <div className="flex justify-between text-slate-400">
                <span>Total Amount:</span>
                <span className="text-white font-bold">${orderComplete.total_amount} {orderComplete.currency}</span>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>Status:</span>
                <span className="text-brand-300 font-semibold">{orderComplete.status}</span>
              </div>
            </div>
            <button
              onClick={() => {
                setIsOpen(false);
                setOrderComplete(null);
              }}
              className="w-full py-2.5 rounded-xl bg-brand-500 text-black font-semibold text-xs hover:bg-brand-400 transition-colors"
            >
              Continue Shopping
            </button>
          </div>
        ) : items.length === 0 ? (
          <div className="py-20 text-center text-slate-500 space-y-2">
            <p className="text-sm">Your cart is empty.</p>
            <p className="text-xs">Browse the Marketplace for concept products and studio gear.</p>
          </div>
        ) : (
          <div className="flex-1 flex flex-col justify-between pt-4">
            <div className="space-y-3 overflow-y-auto max-h-[40vh] pr-1">
              {items.map((item) => (
                <div key={item.product.id} className="flex items-center justify-between p-3 rounded-xl bg-white/5 border border-white/5">
                  <div className="flex items-center space-x-3">
                    {item.product.images?.[0] && (
                      <img src={item.product.images[0]} alt={item.product.title} className="w-12 h-12 object-cover rounded-lg" />
                    )}
                    <div>
                      <h4 className="text-xs font-semibold text-white line-clamp-1">{item.product.title}</h4>
                      <div className="text-[11px] text-slate-400 mt-0.5">
                        {item.quantity} x ${item.product.price}
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={() => removeFromCart(item.product.id)}
                    className="p-1.5 text-slate-500 hover:text-rose-400 rounded-lg hover:bg-white/5"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>

            {/* Checkout Options */}
            <div className="pt-4 border-t border-white/10 space-y-3">
              {/* Coupon validator */}
              <div className="space-y-1">
                <div className="flex space-x-2">
                  <input
                    type="text"
                    placeholder="Coupon (e.g. GLOW2026)"
                    value={couponCode}
                    onChange={(e) => setCouponCode(e.target.value)}
                    className="flex-1 px-3 py-1.5 rounded-lg bg-black/40 border border-white/10 text-xs text-white uppercase placeholder:normal-case focus:border-brand-500 outline-none"
                  />
                  <button
                    onClick={handleApplyCoupon}
                    className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-medium text-white flex items-center space-x-1"
                  >
                    <Tag className="w-3.5 h-3.5" />
                    <span>Apply</span>
                  </button>
                </div>
                {couponSuccessMsg && <p className="text-[11px] text-emerald-400">{couponSuccessMsg}</p>}
                {couponErrorMsg && <p className="text-[11px] text-rose-400">{couponErrorMsg}</p>}
              </div>

              {/* Delivery fields */}
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div>
                  <label className="text-[10px] text-slate-400">City</label>
                  <input
                    type="text"
                    value={shippingCity}
                    onChange={(e) => setShippingCity(e.target.value)}
                    className="w-full px-2.5 py-1.5 rounded-lg bg-black/40 border border-white/10 text-white outline-none"
                  />
                </div>
                <div>
                  <label className="text-[10px] text-slate-400">Phone</label>
                  <input
                    type="text"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full px-2.5 py-1.5 rounded-lg bg-black/40 border border-white/10 text-white outline-none"
                  />
                </div>
              </div>

              {/* Payment Channel */}
              <div>
                <label className="text-[10px] text-slate-400 block mb-1">Payment Method</label>
                <div className="grid grid-cols-3 gap-1.5 text-[11px]">
                  {[
                    { id: 'ECOCASH', label: 'EcoCash' },
                    { id: 'PAYNOW', label: 'Paynow' },
                    { id: 'AGENT_CASH', label: 'Agent Cash' },
                  ].map((ch) => (
                    <button
                      key={ch.id}
                      onClick={() => setPaymentChannel(ch.id)}
                      className={`py-1.5 px-2 rounded-lg border text-center transition-all ${
                        paymentChannel === ch.id
                          ? 'border-brand-500 bg-brand-500/20 text-brand-300 font-semibold'
                          : 'border-white/10 bg-black/20 text-slate-400'
                      }`}
                    >
                      {ch.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Pricing Breakdown */}
              <div className="pt-2 text-xs space-y-1">
                <div className="flex justify-between text-slate-400">
                  <span>Subtotal:</span>
                  <span>${totalPrice.toFixed(2)}</span>
                </div>
                {discountAmount > 0 && (
                  <div className="flex justify-between text-emerald-400">
                    <span>Discount:</span>
                    <span>-${discountAmount.toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between text-sm font-bold text-white pt-1 border-t border-white/10">
                  <span>Total Payable:</span>
                  <span className="text-brand-300">${finalPayable.toFixed(2)} USD</span>
                </div>
              </div>

              {/* Action Button */}
              <button
                onClick={handleCheckout}
                disabled={isSubmitting}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-brand-500 to-brand-400 text-black font-bold text-xs tracking-wider uppercase hover:shadow-glow-gold transition-all disabled:opacity-50"
              >
                {isSubmitting ? 'Securing Transaction...' : `Pay $${finalPayable.toFixed(2)} via ${paymentChannel}`}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
