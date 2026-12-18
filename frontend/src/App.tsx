import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { CartDrawer } from './components/CartDrawer';

import { HomeView } from './views/HomeView';
import { CreativeView } from './views/CreativeView';
import { BusinessView } from './views/BusinessView';
import { MarketplaceView } from './views/MarketplaceView';
import { ServicesView } from './views/ServicesView';
import { CityGridView } from './views/CityGridView';
import { ProjectsView } from './views/ProjectsView';
import { SeedingView } from './views/SeedingView';
import { RewardsView } from './views/RewardsView';
import { AffiliatesView } from './views/AffiliatesView';
import { AdminView } from './views/AdminView';

export function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <CartProvider>
          <div className="min-h-screen flex flex-col bg-[#080C14] text-slate-100 selection:bg-brand-500 selection:text-black">
            <Navbar />
            <main className="flex-1">
              <Routes>
                <Route path="/" element={<HomeView />} />
                <Route path="/creative" element={<CreativeView />} />
                <Route path="/business" element={<BusinessView />} />
                <Route path="/marketplace" element={<MarketplaceView />} />
                <Route path="/services" element={<ServicesView />} />
                <Route path="/city-grid" element={<CityGridView />} />
                <Route path="/projects" element={<ProjectsView />} />
                <Route path="/seeding" element={<SeedingView />} />
                <Route path="/rewards" element={<RewardsView />} />
                <Route path="/affiliates" element={<AffiliatesView />} />
                <Route path="/admin" element={<AdminView />} />
              </Routes>
            </main>
            <Footer />
            <CartDrawer />
          </div>
        </CartProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
