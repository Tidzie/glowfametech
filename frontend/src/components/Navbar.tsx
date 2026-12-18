import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import {
  Sparkles,
  ShoppingBag,
  Menu,
  X,
  Compass,
  Palette,
  Briefcase,
  Store,
  Wrench,
  Building2,
  FolderGit2,
  Coins,
  Gift,
  Share2,
  ShieldAlert,
  UserCheck,
  ChevronDown
} from 'lucide-react';

export const Navbar: React.FC = () => {
  const { user, currentRole, quickSwitch, logout } = useAuth();
  const { totalCount, setIsOpen } = useCart();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [roleDropdownOpen, setRoleDropdownOpen] = useState(false);
  const location = useLocation();

  const navItems = [
    { label: 'Explore', path: '/', icon: Compass },
    { label: 'Creative', path: '/creative', icon: Palette },
    { label: 'Business', path: '/business', icon: Briefcase },
    { label: 'Marketplace', path: '/marketplace', icon: Store },
    { label: 'Services', path: '/services', icon: Wrench },
    { label: 'City Grid', path: '/city-grid', icon: Building2 },
    { label: 'Projects', path: '/projects', icon: FolderGit2 },
    { label: 'Seeding', path: '/seeding', icon: Coins },
    { label: 'Rewards', path: '/rewards', icon: Gift },
    { label: 'Affiliates', path: '/affiliates', icon: Share2 },
  ];

  if (user?.active_roles?.includes('ADMIN') || user?.active_roles?.includes('FINANCE') || user?.active_roles?.includes('MODERATOR')) {
    navItems.push({ label: 'Admin', path: '/admin', icon: ShieldAlert });
  }

  const roleColors: Record<string, string> = {
    ADMIN: 'border-rose-500/50 text-rose-300 bg-rose-500/10',
    FINANCE: 'border-emerald-500/50 text-emerald-300 bg-emerald-500/10',
    CREATIVE: 'border-purple-500/50 text-purple-300 bg-purple-500/10',
    BUSINESS: 'border-amber-500/50 text-amber-300 bg-amber-500/10',
    HOST: 'border-cyan-500/50 text-cyan-300 bg-cyan-500/10',
    AGENT: 'border-orange-500/50 text-orange-300 bg-orange-500/10',
    CUSTOMER: 'border-slate-500/50 text-slate-300 bg-slate-500/10',
  };

  return (
    <header className="sticky top-0 z-40 w-full glass-panel border-b border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Brand Logo */}
          <Link to="/" className="flex items-center space-x-3 group">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-brand-400 to-brand-600 flex items-center justify-center shadow-glow-gold group-hover:scale-105 transition-transform">
              <Sparkles className="w-6 h-6 text-black" />
            </div>
            <div>
              <span className="font-display font-extrabold text-xl tracking-wider gold-gradient-text">
                G.EMPIRE
              </span>
              <span className="block text-[10px] tracking-widest text-slate-400 font-medium uppercase">
                GlowFameTech
              </span>
            </div>
          </Link>

          {/* Desktop Nav Items */}
          <nav className="hidden xl:flex items-center space-x-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all flex items-center space-x-1.5 ${
                    isActive
                      ? 'bg-brand-500/20 text-brand-300 border border-brand-500/30'
                      : 'text-slate-300 hover:text-white hover:bg-white/5'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* Right Section: Persona Switcher, Cart, Profile */}
          <div className="flex items-center space-x-3">
            {/* Quick Persona Switcher */}
            <div className="relative">
              <button
                onClick={() => setRoleDropdownOpen(!roleDropdownOpen)}
                className={`text-xs px-2.5 py-1 rounded-full border flex items-center space-x-1.5 font-medium transition-all ${
                  roleColors[currentRole] || 'border-brand-500/40 text-brand-300'
                }`}
              >
                <UserCheck className="w-3 h-3" />
                <span>{currentRole}</span>
                <ChevronDown className="w-3 h-3 opacity-70" />
              </button>

              {roleDropdownOpen && (
                <div className="absolute right-0 mt-2 w-56 glass-panel rounded-xl shadow-2xl p-2 z-50 border border-white/10">
                  <div className="text-[10px] font-semibold text-slate-400 px-2 py-1 tracking-wider uppercase">
                    Switch Test Persona
                  </div>
                  <div className="space-y-0.5">
                    {[
                      { key: 'admin', label: 'Admin (Full Control)', role: 'ADMIN' },
                      { key: 'creative', label: 'Creative (Tariro Gold)', role: 'CREATIVE' },
                      { key: 'business', label: 'Brand (Farai Mataranyika)', role: 'BUSINESS' },
                      { key: 'host', label: 'Host (Zambezi Eco Lodge)', role: 'HOST' },
                      { key: 'agent', label: 'Physical Cash Agent', role: 'AGENT' },
                      { key: 'customer', label: 'Shopper / Guest', role: 'CUSTOMER' },
                    ].map((p) => (
                      <button
                        key={p.key}
                        onClick={() => {
                          quickSwitch(p.key as any);
                          setRoleDropdownOpen(false);
                        }}
                        className={`w-full text-left px-2.5 py-1.5 rounded-lg text-xs flex items-center justify-between hover:bg-white/10 transition-colors ${
                          currentRole === p.role ? 'text-brand-300 font-semibold bg-brand-500/10' : 'text-slate-300'
                        }`}
                      >
                        <span>{p.label}</span>
                        {currentRole === p.role && <span className="w-1.5 h-1.5 rounded-full bg-brand-400" />}
                      </button>
                    ))}
                  </div>
                  {user && (
                    <div className="pt-2 border-t border-white/10 mt-1">
                      <button
                        onClick={() => {
                          logout();
                          setRoleDropdownOpen(false);
                        }}
                        className="w-full text-left px-2.5 py-1 text-xs text-rose-400 hover:bg-rose-500/10 rounded-lg transition-colors"
                      >
                        Sign Out
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Shopping Cart Button */}
            <button
              onClick={() => setIsOpen(true)}
              className="relative p-2 rounded-lg bg-white/5 hover:bg-white/10 text-slate-200 transition-colors"
              title="Cart"
            >
              <ShoppingBag className="w-5 h-5 text-brand-300" />
              {totalCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-brand-500 text-black text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                  {totalCount}
                </span>
              )}
            </button>

            {/* Mobile Hamburger Toggle */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="xl:hidden p-2 rounded-lg bg-white/5 hover:bg-white/10 text-slate-200"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="xl:hidden border-t border-white/10 bg-[#0A0F1D] px-4 pt-2 pb-4 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setMobileMenuOpen(false)}
                className={`flex items-center space-x-2 px-3 py-2 rounded-lg text-sm font-medium ${
                  isActive
                    ? 'bg-brand-500/20 text-brand-300'
                    : 'text-slate-300 hover:bg-white/5'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>
      )}
    </header>
  );
};
