import React, { useState, useEffect } from 'react';
import { apiRequest } from '../services/api';
import { useCart } from '../context/CartContext';
import { Product } from '../types';
import { Store, ShoppingCart, Check, Tag } from 'lucide-react';

export const MarketplaceView: React.FC = () => {
  const { addToCart } = useCart();
  const [products, setProducts] = useState<Product[]>([]);
  const [addedId, setAddedId] = useState<string | null>(null);

  useEffect(() => {
    apiRequest<any>('/marketplace/products/').then((res) => setProducts(res.results || res)).catch(() => {});
  }, []);

  const handleAdd = (p: Product) => {
    addToCart(p, 1);
    setAddedId(p.id);
    setTimeout(() => setAddedId(null), 1500);
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      <div className="border-b border-white/10 pb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center space-x-1.5 text-xs text-brand-400 font-bold uppercase tracking-wider mb-1">
            <Store className="w-3.5 h-3.5" />
            <span>Marketplace & Multi-Vendor Stores</span>
          </div>
          <h1 className="text-3xl font-display font-extrabold text-white">Ecosystem Concept Store & Gear</h1>
          <p className="text-xs text-slate-400 mt-1">
            Official lifestyle merchandise, designer collections, and professional audio/video hardware.
          </p>
        </div>
      </div>

      {/* Products Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {products.map((p) => (
          <div key={p.id} className="glass-card rounded-2xl overflow-hidden flex flex-col justify-between p-5 space-y-4">
            <div className="space-y-3">
              {p.images?.[0] ? (
                <div className="w-full h-48 rounded-xl overflow-hidden bg-black/40 relative">
                  <img src={p.images[0]} alt={p.title} className="w-full h-full object-cover hover:scale-105 transition-transform duration-300" />
                  <span className="absolute top-2 right-2 px-2 py-0.5 rounded-md text-[10px] font-bold bg-black/60 text-brand-300 backdrop-blur-md border border-white/10">
                    {p.store_name}
                  </span>
                </div>
              ) : (
                <div className="w-full h-48 rounded-xl bg-white/5 flex items-center justify-center text-slate-600">
                  <Store className="w-12 h-12" />
                </div>
              )}

              <div>
                <span className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold">{p.category_name || 'Concept Gear'}</span>
                <h3 className="text-base font-bold text-white font-display mt-0.5 line-clamp-1">{p.title}</h3>
                <p className="text-xs text-slate-300 mt-1 line-clamp-2 leading-relaxed">{p.description}</p>
              </div>
            </div>

            <div className="pt-3 border-t border-white/5 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-lg font-extrabold text-white">${p.price}</span>
                  <span className="text-[10px] text-slate-400 ml-1">{p.currency}</span>
                </div>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                  p.stock_quantity > 0
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                    : 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                }`}>
                  {p.stock_quantity > 0 ? `${p.stock_quantity} in stock` : 'Out of stock'}
                </span>
              </div>

              <button
                onClick={() => handleAdd(p)}
                disabled={p.stock_quantity === 0}
                className="w-full py-2.5 rounded-xl bg-brand-500 text-black font-bold text-xs uppercase tracking-wider hover:bg-brand-400 shadow-glow-gold transition-all flex items-center justify-center space-x-1.5 disabled:opacity-40"
              >
                {addedId === p.id ? (
                  <>
                    <Check className="w-4 h-4" />
                    <span>Added to Cart!</span>
                  </>
                ) : (
                  <>
                    <ShoppingCart className="w-4 h-4" />
                    <span>Add to Cart</span>
                  </>
                )}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
