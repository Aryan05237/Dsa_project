import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import HeroSearch from './components/HeroSearch';
import ValuationDossier from './components/ValuationDossier';
import FeaturedProperties from './components/FeaturedProperties';
import Footer from './components/Footer';
import { predictPrice } from './api';
import { Home, TrendingUp, Building2 } from 'lucide-react';

export default function App() {
  const [selectedLocation, setSelectedLocation] = useState('Assagao');
  const [areaSqm, setAreaSqm] = useState(140.0);
  const [sizeBhk, setSizeBhk] = useState(3);
  const [customLandRate, setCustomLandRate] = useState(150845);
  const [isCustomRate, setIsCustomRate] = useState(false);
  const [activeFilter, setActiveFilter] = useState('all');
  const [activeTab, setActiveTab] = useState('home'); // 'home' | 'valuation' | 'listings'

  const [prediction, setPrediction] = useState(null);
  const [loading, setLoading] = useState(false);

  const handlePredict = async (params = {}, switchToResult = false) => {
    setLoading(true);
    try {
      const loc = params.location || selectedLocation;
      const area = params.area_sqm || areaSqm;
      const bhk = params.size_bhk || sizeBhk;
      const rate =
        params.custom_land_rate !== undefined
          ? params.custom_land_rate
          : isCustomRate
            ? customLandRate
            : null;

      const res = await predictPrice({
        location: loc,
        area_sqm: parseFloat(area),
        size_bhk: parseInt(bhk),
        bedrooms: parseInt(bhk),
        custom_land_rate: rate ? parseFloat(rate) : null
      });
      setPrediction(res);

      if (switchToResult) {
        setActiveTab('valuation');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    } catch (e) {
      console.error('Prediction failed', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    handlePredict({}, false);
  }, []);

  const handleSelectProperty = (prop) => {
    setSelectedLocation(prop.location);
    setAreaSqm(prop.area_sqm);
    setSizeBhk(prop.size_bhk);
    setCustomLandRate(prop.rate_per_sqm);
    setIsCustomRate(true);

    handlePredict(
      {
        location: prop.location,
        area_sqm: prop.area_sqm,
        size_bhk: prop.size_bhk,
        custom_land_rate: prop.rate_per_sqm
      },
      true
    );
  };

  return (
    <div className="min-h-screen bg-slate-950 flex justify-center font-sans antialiased selection:bg-slate-900 selection:text-white">
      {/* Mobile App Frame */}
      <div className="w-full max-w-md min-h-screen bg-slate-50 text-slate-900 flex flex-col relative shadow-2xl">
        {/* Top App Bar */}
        <Navbar
          onEstimateClick={() => {
            setActiveTab('home');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        />

        {/* Scrollable Screen Content */}
        <main className="flex-1 pb-24">
          {activeTab === 'home' && (
            <>
              <HeroSearch
                onPredict={(params) => handlePredict(params, true)}
                selectedLocation={selectedLocation}
                setSelectedLocation={setSelectedLocation}
                areaSqm={areaSqm}
                setAreaSqm={setAreaSqm}
                sizeBhk={sizeBhk}
                setSizeBhk={setSizeBhk}
                customLandRate={customLandRate}
                setCustomLandRate={setCustomLandRate}
                isCustomRate={isCustomRate}
                setIsCustomRate={setIsCustomRate}
                activeFilter={activeFilter}
                setActiveFilter={setActiveFilter}
                loading={loading}
              />
              <Footer />
            </>
          )}

          {activeTab === 'valuation' && (
            <div className="pt-20">
              <ValuationDossier
                prediction={prediction}
                onNewEstimate={() => {
                  setActiveTab('home');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              />
            </div>
          )}

          {activeTab === 'listings' && (
            <div className="pt-20">
              <FeaturedProperties
                onSelectProperty={handleSelectProperty}
                activeFilter={activeFilter}
                setActiveFilter={setActiveFilter}
              />
            </div>
          )}
        </main>

        {/* Fixed Mobile Bottom Tab Bar */}
        <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md z-50 bg-white/95 backdrop-blur-xl border-t border-slate-200/90 px-4 py-2 pb-3 flex items-center justify-around shadow-[0_-8px_30px_rgba(15,23,42,0.08)]">
          {[
            { id: 'home', label: 'Search', icon: Home },
            { id: 'valuation', label: 'Valuation', icon: TrendingUp },
            { id: 'listings', label: 'Properties', icon: Building2 }
          ].map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveTab(item.id);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className={`flex flex-col items-center gap-1 px-5 py-1.5 rounded-2xl transition-all cursor-pointer ${
                  isActive
                    ? 'bg-slate-950 text-white shadow-md'
                    : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span className="text-[11px] font-semibold tracking-tight">{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
