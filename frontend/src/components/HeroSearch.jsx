import React, { useState, useEffect } from 'react';
import {
  MapPin,
  Home,
  DollarSign,
  Bed,
  SlidersHorizontal,
  ArrowRight
} from 'lucide-react';
import { fetchLocations } from '../api';

export default function HeroSearch({
  onPredict,
  selectedLocation,
  setSelectedLocation,
  areaSqm,
  setAreaSqm,
  sizeBhk,
  setSizeBhk,
  customLandRate,
  setCustomLandRate,
  isCustomRate,
  setIsCustomRate,
  activeFilter,
  setActiveFilter,
  loading
}) {
  const [activeTab, setActiveTab] = useState('predict');
  const [propertyType, setPropertyType] = useState('Luxury Villa');
  const [locationInput, setLocationInput] = useState(selectedLocation || 'Assagao');
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [locations, setLocations] = useState([]);

  useEffect(() => {
    async function load() {
      try {
        const data = await fetchLocations();
        setLocations(data.locations || []);
      } catch (e) {
        console.error(e);
      }
    }
    load();
  }, []);

  useEffect(() => {
    if (!isCustomRate && locations.length > 0) {
      const locObj = locations.find(
        (l) => l.location.toLowerCase() === selectedLocation.toLowerCase()
      );
      if (locObj) {
        setCustomLandRate(locObj.median_rate);
      }
    }
  }, [selectedLocation, locations, isCustomRate]);

  const handleLocationChange = (e) => {
    const val = e.target.value;
    setLocationInput(val);
    const trimmed = val.trim().toLowerCase();
    if (trimmed.length > 0) {
      const matches = locations
        .filter((l) => l.location.toLowerCase().includes(trimmed))
        .slice(0, 5);
      setSuggestions(matches);
      setShowSuggestions(matches.length > 0);
    } else {
      setSuggestions([]);
      setShowSuggestions(false);
    }
  };

  const handleSelectSuggestion = (loc) => {
    setLocationInput(loc);
    setSelectedLocation(loc);
    setShowSuggestions(false);
    setIsCustomRate(false);
  };

  const handleSubmit = (e) => {
    if (e) e.preventDefault();
    onPredict({
      location: selectedLocation || locationInput,
      area_sqm: areaSqm,
      size_bhk: sizeBhk,
      bedrooms: sizeBhk,
      custom_land_rate: isCustomRate ? customLandRate : null
    });
  };

  return (
    <div id="home" className="relative pt-16">
      {/* Mobile Hero Banner */}
      <div className="relative h-64 overflow-hidden">
        <img
          src="https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80"
          alt="Modern Goa Villa"
          className="w-full h-full object-cover object-center brightness-[0.72]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/45 to-slate-950/60" />

        <div className="absolute inset-0 flex flex-col justify-end p-5 pb-10">
          <h1 className="text-2xl font-extrabold text-white tracking-tight leading-tight">
            Find Your Perfect Home <br />
            <span className="text-white/90 font-semibold text-lg">
              Smart Search, Trusted Results.
            </span>
          </h1>
          <p className="text-xs text-white/75 mt-1.5 leading-relaxed">
            Discover Goa residences and estimate property values with confidence.
          </p>
        </div>
      </div>

      {/* Mobile Search & Valuation Card */}
      <div className="relative z-20 px-4 -mt-6">
        {/* Top Mode Tabs */}
        <div className="flex">
          <div className="flex bg-white p-1 rounded-t-2xl border-t border-x border-slate-200/80 shadow-sm">
            {[
              { id: 'predict', label: 'Buy' },
              { id: 'rent', label: 'Rent' },
              { id: 'sell', label: 'Sell' }
            ].map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  type="button"
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    isActive
                      ? 'bg-slate-950 text-white shadow-sm'
                      : 'text-slate-600 hover:text-slate-950'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* White Card */}
        <div className="bg-white rounded-b-3xl rounded-tr-3xl shadow-xl p-4 border border-slate-200/70">
          <form onSubmit={handleSubmit} className="space-y-3.5">
            {/* Looking for */}
            <div className="space-y-1">
              <label className="block text-[11px] font-bold text-slate-700">
                Looking for
              </label>
              <div className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-2xl bg-slate-50 border border-slate-200/80">
                <Home className="w-4 h-4 text-slate-400 flex-shrink-0" />
                <select
                  value={propertyType}
                  onChange={(e) => setPropertyType(e.target.value)}
                  className="w-full bg-transparent text-xs font-semibold text-slate-800 focus:outline-none cursor-pointer"
                >
                  <option value="Luxury Villa">Luxury Villa</option>
                  <option value="Modern Apartment">Modern Apartment</option>
                  <option value="Residential House">Residential House</option>
                  <option value="Coastal Penthouse">Coastal Penthouse</option>
                </select>
              </div>
            </div>

            {/* Location */}
            <div className="space-y-1 relative">
              <label className="block text-[11px] font-bold text-slate-700">
                Location
              </label>
              <div className="flex items-center gap-2 px-3.5 py-2.5 rounded-2xl bg-slate-50 border border-slate-200/80">
                <MapPin className="w-4 h-4 text-slate-400 flex-shrink-0" />
                <input
                  type="text"
                  value={locationInput}
                  onChange={handleLocationChange}
                  onFocus={() => locationInput && suggestions.length > 0 && setShowSuggestions(true)}
                  placeholder="Location in Goa..."
                  className="w-full bg-transparent text-xs font-semibold text-slate-900 focus:outline-none placeholder:text-slate-400"
                />
              </div>

              {showSuggestions && suggestions.length > 0 && (
                <div className="absolute left-0 right-0 top-full mt-1.5 bg-white rounded-2xl shadow-2xl border border-slate-100 z-50 overflow-hidden divide-y divide-slate-100">
                  {suggestions.map((item) => (
                    <div
                      key={item.location}
                      onClick={() => handleSelectSuggestion(item.location)}
                      className="px-3.5 py-2.5 hover:bg-slate-50 cursor-pointer flex items-center justify-between text-xs"
                    >
                      <span className="font-bold text-slate-900">{item.location}</span>
                      <span className="font-mono text-[11px] text-slate-500">
                        ₹{Math.round(item.median_rate || 0).toLocaleString()}/sqm
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* 2-Column Grid: Land Rate & Rooms */}
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <label className="block text-[11px] font-bold text-slate-700">
                    Land Rate (₹/sqm)
                  </label>
                  {isCustomRate && (
                    <button
                      type="button"
                      onClick={() => {
                        setIsCustomRate(false);
                        const locObj = locations.find(
                          (l) => l.location.toLowerCase() === selectedLocation.toLowerCase()
                        );
                        if (locObj) setCustomLandRate(locObj.median_rate);
                      }}
                      className="text-[10px] text-slate-900 font-semibold underline cursor-pointer"
                    >
                      Reset
                    </button>
                  )}
                </div>
                <div className="flex items-center gap-1.5 px-3 py-2.5 rounded-2xl bg-slate-50 border border-slate-200/80">
                  <DollarSign className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                  <input
                    type="number"
                    value={Math.round(customLandRate || 0)}
                    onChange={(e) => {
                      setCustomLandRate(parseFloat(e.target.value) || 0);
                      setIsCustomRate(true);
                    }}
                    className="w-full bg-transparent text-xs font-semibold text-slate-900 focus:outline-none"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="block text-[11px] font-bold text-slate-700">
                  Bedrooms
                </label>
                <div className="flex items-center gap-1.5 px-3 py-2.5 rounded-2xl bg-slate-50 border border-slate-200/80">
                  <Bed className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                  <select
                    value={sizeBhk}
                    onChange={(e) => setSizeBhk(parseInt(e.target.value))}
                    className="w-full bg-transparent text-xs font-semibold text-slate-800 focus:outline-none cursor-pointer"
                  >
                    <option value="1">1 BHK</option>
                    <option value="2">2 BHK</option>
                    <option value="3">3 BHK</option>
                    <option value="4">4 BHK</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Area Slider */}
            <div className="pt-1">
              <div className="flex items-center justify-between text-xs mb-1 font-semibold text-slate-600">
                <span>Built-up Area</span>
                <span className="text-slate-900 font-bold">
                  {areaSqm} sqm ({Math.round(areaSqm * 10.764)} sqft)
                </span>
              </div>
              <input
                type="range"
                min="40"
                max="300"
                step="1"
                value={areaSqm}
                onChange={(e) => setAreaSqm(parseFloat(e.target.value))}
                className="w-full accent-slate-950 cursor-pointer"
              />
            </div>

            {/* Filter Pills */}
            <div className="flex items-center gap-1.5 overflow-x-auto py-1 scrollbar-none">
              <SlidersHorizontal className="w-3.5 h-3.5 text-slate-500 flex-shrink-0 mr-1" />
              {[
                { id: 'all', label: 'All' },
                { id: 'villas', label: 'House' },
                { id: 'beachside', label: 'Residential' },
                { id: 'apartment', label: 'Apartment' },
                { id: 'luxury', label: 'Luxury' }
              ].map((pill) => {
                const isSelected = activeFilter === pill.id;
                return (
                  <button
                    type="button"
                    key={pill.id}
                    onClick={() => setActiveFilter(pill.id)}
                    className={`text-[11px] px-3 py-1 rounded-full font-medium transition-all cursor-pointer whitespace-nowrap ${
                      isSelected
                        ? 'bg-slate-950 text-white font-semibold'
                        : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {pill.label}
                  </button>
                );
              })}
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-2xl bg-slate-950 hover:bg-slate-800 text-white text-xs font-bold tracking-wide transition-all shadow-lg active:scale-[0.98] flex items-center justify-center gap-2 cursor-pointer"
            >
              {loading ? (
                <span>Calculating Estimate...</span>
              ) : (
                <>
                  <span>Get Valuation</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
