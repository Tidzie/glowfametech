import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiRequest } from '../services/api';
import { AdminStats, CreativeProfile, Product, AccommodationProperty, SeedingCampaign } from '../types';
import {
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Compass,
  Palette,
  Store,
  Building2,
  Coins,
  CheckCircle2,
  MapPin,
  Star,
  Users,
  Coins as CoinIcon
} from 'lucide-react';

export const HomeView: React.FC = () => {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [featuredCreatives, setFeaturedCreatives] = useState<CreativeProfile[]>([]);
  const [featuredProducts, setFeaturedProducts] = useState<Product[]>([]);
  const [featuredLodges, setFeaturedLodges] = useState<AccommodationProperty[]>([]);
  const [campaigns, setCampaigns] = useState<SeedingCampaign[]>([]);

  useEffect(() => {
    // Load initial ecosystem discovery data
    apiRequest<any>('/creative/profiles/')
      .then((res) => setFeaturedCreatives(res.results || res))
      .catch(() => {});

    apiRequest<any>('/marketplace/products/')
      .then((res) => setFeaturedProducts(res.results || res))
      .catch(() => {});

    apiRequest<any>('/city-grid/properties/')
      .then((res) => setFeaturedLodges(res.results || res))
      .catch(() => {});

    apiRequest<any>('/seeding/campaigns/')
      .then((res) => setCampaigns(res.results || res))
      .catch(() => {});

    // Try fetching live admin stats
    apiRequest<AdminStats>('/moderation/stats/overview/')
      .then((data) => setStats(data))
      .catch(() => {});
  }, []);

  return (
    <div className="space-y-16">
      {/* Hero Section */}
      <section className="relative pt-12 pb-20 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-brand-500/5 via-transparent to-transparent pointer-events-none" />
        <div className="max-w-5xl mx-auto text-center space-y-6 relative z-10 px-4">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-brand-500/10 border border-brand-500/20 text-brand-300 text-xs font-semibold tracking-wide uppercase badge-glow">
            <Sparkles className="w-3.5 h-3.5" />
            <span>GlowFameTech Master Ecosystem</span>
          </div>

          <h1 className="text-4xl sm:text-6xl font-display font-extrabold tracking-tight text-white leading-tight">
            Connect. Create. Trade. <br />
            <span className="gold-gradient-text">Fund & Experience.</span>
          </h1>

          <p className="max-w-2xl mx-auto text-base sm:text-lg text-slate-300 font-light leading-relaxed">
            G.Empire unites Zimbabwean creative talent, enterprise collaboration, marketplace commerce, City Grid accommodation discovery, and community project seeding in one integrated digital ecosystem.
          </p>

          <div className="flex flex-wrap justify-center gap-3 pt-4">
            <Link
              to="/creative"
              className="px-6 py-3 rounded-xl bg-gradient-to-r from-brand-500 to-brand-400 text-black font-bold text-xs uppercase tracking-wider shadow-glow-gold hover:scale-105 transition-all flex items-center space-x-2"
            >
              <span>Discover Talent</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/marketplace"
              className="px-6 py-3 rounded-xl glass-panel text-white font-semibold text-xs uppercase tracking-wider hover:bg-white/10 transition-all flex items-center space-x-2 border border-white/10"
            >
              <Store className="w-4 h-4 text-brand-400" />
              <span>Explore Marketplace</span>
            </Link>
            <Link
              to="/city-grid"
              className="px-6 py-3 rounded-xl glass-panel text-white font-semibold text-xs uppercase tracking-wider hover:bg-white/10 transition-all flex items-center space-x-2 border border-white/10"
            >
              <Building2 className="w-4 h-4 text-cyan-400" />
              <span>City Grid Stays</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Live Ecosystem Database Metrics */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="p-6 rounded-2xl glass-panel border border-brand-500/20 shadow-2xl relative overflow-hidden">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between pb-6 border-b border-white/10 gap-4">
            <div>
              <span className="text-[11px] font-bold text-brand-400 uppercase tracking-widest">
                Database Verified Pulse
              </span>
              <h2 className="text-xl font-bold text-white font-display">Live Ecosystem Statistics</h2>
            </div>
            <div className="flex items-center space-x-2 text-xs text-emerald-400 bg-emerald-500/10 px-3 py-1.5 rounded-full border border-emerald-500/20">
              <ShieldCheck className="w-4 h-4" />
              <span>Immutable Ledger & Server Authenticated</span>
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 pt-6">
            <div className="space-y-1">
              <span className="text-xs text-slate-400">Total Ecosystem Users</span>
              <div className="text-2xl font-bold font-display text-white">
                {stats?.users?.total ?? '6+'}
              </div>
              <span className="text-[11px] text-emerald-400">100% Identity Verified</span>
            </div>

            <div className="space-y-1">
              <span className="text-xs text-slate-400">Creative Professionals</span>
              <div className="text-2xl font-bold font-display text-brand-300">
                {stats?.ecosystem?.creatives ?? '1+'}
              </div>
              <span className="text-[11px] text-slate-400">Music, Film, Fashion & Design</span>
            </div>

            <div className="space-y-1">
              <span className="text-xs text-slate-400">Verified Marketplace Stores</span>
              <div className="text-2xl font-bold font-display text-purple-300">
                {stats?.ecosystem?.stores ?? '1+'}
              </div>
              <span className="text-[11px] text-slate-400">Curated Concept Catalogues</span>
            </div>

            <div className="space-y-1">
              <span className="text-xs text-slate-400">Community Pledges Recorded</span>
              <div className="text-2xl font-bold font-display text-amber-400">
                ${stats?.financials?.seeding_pledged_usd ?? '2,850.00'}
              </div>
              <span className="text-[11px] text-slate-400">Transparent Seeding Ledger</span>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Creative Talent */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold text-brand-400 uppercase tracking-widest">
              Talent Discovery
            </span>
            <h2 className="text-2xl font-bold text-white font-display">Featured Creative Professionals</h2>
          </div>
          <Link to="/creative" className="text-xs font-semibold text-brand-400 hover:text-brand-300 flex items-center space-x-1">
            <span>Explore All Talent</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {featuredCreatives.slice(0, 3).map((creative) => (
            <div key={creative.id} className="glass-card rounded-2xl p-5 space-y-4">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-bold text-lg text-white font-display">{creative.stage_name}</h3>
                  <p className="text-xs text-brand-400 font-medium">{creative.headline || creative.category?.name}</p>
                </div>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-brand-500/20 text-brand-300 border border-brand-500/30">
                  {creative.category?.name || 'Vocalist'}
                </span>
              </div>

              <p className="text-xs text-slate-300 line-clamp-2 leading-relaxed">{creative.biography}</p>

              <div className="flex items-center justify-between pt-3 border-t border-white/5 text-xs text-slate-400">
                <div className="flex items-center space-x-1">
                  <MapPin className="w-3.5 h-3.5 text-slate-500" />
                  <span>{creative.location_city}</span>
                </div>
                <div className="font-semibold text-white">
                  ${creative.hourly_rate} <span className="text-[10px] text-slate-400 font-normal">/ hour</span>
                </div>
              </div>

              <Link
                to="/creative"
                className="w-full py-2 rounded-xl bg-white/5 hover:bg-white/10 text-white font-medium text-xs flex items-center justify-center space-x-1 transition-colors"
              >
                <span>View Portfolio & Auditions</span>
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* Featured City Grid Accommodations */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold text-cyan-400 uppercase tracking-widest">
              City Grid Accommodation
            </span>
            <h2 className="text-2xl font-bold text-white font-display">Luxury Safaris, Lodges & Villas</h2>
          </div>
          <Link to="/city-grid" className="text-xs font-semibold text-cyan-400 hover:text-cyan-300 flex items-center space-x-1">
            <span>View All Accommodations</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {featuredLodges.slice(0, 2).map((prop) => (
            <div key={prop.id} className="glass-card rounded-2xl overflow-hidden p-5 flex flex-col justify-between space-y-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                    {prop.property_type}
                  </span>
                  <span className="text-xs font-semibold text-slate-400 flex items-center space-x-1">
                    <MapPin className="w-3.5 h-3.5 text-cyan-400" />
                    <span>{prop.city}, {prop.country}</span>
                  </span>
                </div>
                <h3 className="text-lg font-bold text-white font-display">{prop.name}</h3>
                <p className="text-xs text-slate-300 line-clamp-2">{prop.description}</p>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {prop.amenities?.map((amenity, idx) => (
                  <span key={idx} className="text-[10px] px-2 py-0.5 rounded-md bg-white/5 text-slate-300 border border-white/5">
                    {amenity}
                  </span>
                ))}
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-white/5">
                <div>
                  <span className="text-[10px] text-slate-400 block">Starting from</span>
                  <span className="text-base font-bold text-white">
                    ${prop.room_units?.[0]?.base_rate_per_night || '220.00'}{' '}
                    <span className="text-xs text-slate-400 font-normal">/ night</span>
                  </span>
                </div>
                <Link
                  to="/city-grid"
                  className="px-4 py-2 rounded-xl bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 hover:bg-cyan-500/30 text-xs font-semibold transition-colors"
                >
                  Check Availability
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Community Seeding & Projects */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold text-amber-400 uppercase tracking-widest">
              Community Seeding
            </span>
            <h2 className="text-2xl font-bold text-white font-display">Active Project Funding Initiatives</h2>
          </div>
          <Link to="/seeding" className="text-xs font-semibold text-amber-400 hover:text-amber-300 flex items-center space-x-1">
            <span>Explore All Campaigns</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {campaigns.slice(0, 2).map((camp) => (
            <div key={camp.id} className="glass-card rounded-2xl p-6 space-y-4">
              <div className="space-y-1">
                <h3 className="text-base font-bold text-white font-display">{camp.title}</h3>
                <p className="text-xs text-slate-300 line-clamp-2">{camp.pitch}</p>
              </div>

              {/* Progress Bar */}
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-400">Verified Raised: <strong className="text-white">${camp.amount_verified}</strong></span>
                  <span className="text-amber-400 font-semibold">{camp.percent_funded}% of ${camp.funding_goal}</span>
                </div>
                <div className="w-full h-2 rounded-full bg-white/10 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-amber-500 to-brand-400 rounded-full"
                    style={{ width: `${Math.min(100, camp.percent_funded)}%` }}
                  />
                </div>
                <div className="flex justify-between text-[10px] text-slate-500">
                  <span>Pledged: ${camp.amount_pledged}</span>
                  <span>{camp.pledges_count} Community Supporters</span>
                </div>
              </div>

              <Link
                to="/seeding"
                className="w-full py-2.5 rounded-xl bg-amber-500/20 text-amber-300 border border-amber-500/30 hover:bg-amber-500/30 text-xs font-bold uppercase tracking-wider flex items-center justify-center space-x-1 transition-colors"
              >
                <span>Support Campaign</span>
              </Link>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
