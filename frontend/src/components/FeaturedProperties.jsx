import React, { useState, useEffect } from 'react';
import { MapPin, Bed, Maximize2, ArrowUpRight } from 'lucide-react';
import { fetchDataset, fetchLocations } from '../api';

export default function FeaturedProperties({ onSelectProperty, activeFilter }) {
  const [properties, setProperties] = useState([]);
  const [locations, setLocations] = useState([]);
  const [selectedLoc, setSelectedLoc] = useState('');
  const [loading, setLoading] = useState(false);

  const luxuryImages = [
    'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1613977257363-707ba9348227?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1600566753376-12c8ab7fb75b?auto=format&fit=crop&w=800&q=80'
  ];

  useEffect(() => {
    async function load() {
      try {
        const locRes = await fetchLocations();
        setLocations(locRes.locations || []);
      } catch (e) {
        console.error(e);
      }
    }
    load();
  }, []);

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      try {
        const res = await fetchDataset(1, 15, selectedLoc);
        let list = res.data || [];

        if (activeFilter === 'luxury') {
          list = list.filter((p) => p.Price_INR_Lakhs >= 100);
        } else if (activeFilter === 'beachside') {
          const beachTowns = [
            'assagao', 'vagator', 'anjuna', 'candolim',
            'calangute', 'siolim', 'colva', 'benaulim', 'dona paula'
          ];
          list = list.filter((p) => beachTowns.includes(p.Location.toLowerCase()));
        } else if (activeFilter === 'villas') {
          list = list.filter((p) => p.Size_BHK >= 3);
        }

        setProperties(list);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [selectedLoc, activeFilter]);

  return (
    <section id="properties" className="px-4 py-4 space-y-4">
      {/* Header & Location Filter */}
      <div className="space-y-3">
        <div>
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">
            Curated Portfolio
          </span>
          <h2 className="text-xl font-extrabold text-slate-900 tracking-tight">
            Goa Residences
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Tap any listing to run a price estimate.
          </p>
        </div>

        <div className="flex items-center gap-2 bg-white px-3.5 py-2.5 rounded-2xl border border-slate-200 shadow-sm text-xs text-slate-700">
          <MapPin className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
          <select
            value={selectedLoc}
            onChange={(e) => setSelectedLoc(e.target.value)}
            className="w-full bg-transparent focus:outline-none cursor-pointer font-semibold"
          >
            <option value="">All Locations ({locations.length || 19})</option>
            {locations.map((l) => (
              <option key={l.location} value={l.location}>
                {l.location} ({l.count})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Mobile Feed Cards */}
      {loading ? (
        <div className="py-12 text-center text-xs text-slate-500">Loading listings...</div>
      ) : (
        <div className="space-y-4">
          {properties.map((prop, idx) => {
            const ratePerSqm = Math.round((prop.Price_INR_Lakhs * 100000) / prop.Area_sqm);
            const isLuxury = prop.Price_INR_Lakhs >= 100;
            const formattedPrice = isLuxury
              ? `₹${(prop.Price_INR_Lakhs / 100).toFixed(2)} Cr`
              : `₹${prop.Price_INR_Lakhs.toFixed(2)} L`;
            const imageSrc = luxuryImages[idx % luxuryImages.length];

            return (
              <div
                key={idx}
                className="bg-white rounded-3xl border border-slate-200/80 overflow-hidden shadow-sm"
              >
                <div className="relative h-44 overflow-hidden">
                  <img
                    src={imageSrc}
                    alt={prop.Location}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-transparent" />

                  <div className="absolute top-3 left-3 flex gap-1.5">
                    <span className="px-2.5 py-1 rounded-full bg-black/60 backdrop-blur-md text-white text-[10px] font-bold">
                      {prop.Location}
                    </span>
                    {isLuxury && (
                      <span className="px-2.5 py-1 rounded-full bg-amber-500/90 text-white text-[10px] font-bold">
                        Luxury
                      </span>
                    )}
                  </div>

                  <div className="absolute bottom-3 left-3 text-white">
                    <span className="text-xl font-extrabold font-serif tracking-tight">
                      {formattedPrice}
                    </span>
                    <span className="text-[10px] text-white/80 block font-mono">
                      ₹{ratePerSqm.toLocaleString()} / sqm
                    </span>
                  </div>
                </div>

                <div className="p-4 space-y-3">
                  <div className="flex items-center justify-between text-xs text-slate-600">
                    <div className="flex items-center gap-1.5 font-medium">
                      <Bed className="w-3.5 h-3.5 text-slate-400" />
                      <span>{prop.Size_BHK} BHK • {prop.Bedrooms} Beds</span>
                    </div>
                    <div className="flex items-center gap-1.5 font-mono">
                      <Maximize2 className="w-3.5 h-3.5 text-slate-400" />
                      <span>{prop.Area_sqm} sqm</span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      onSelectProperty({
                        location: prop.Location,
                        area_sqm: prop.Area_sqm,
                        size_bhk: prop.Size_BHK,
                        bedrooms: prop.Bedrooms,
                        rate_per_sqm: ratePerSqm
                      })
                    }
                    className="w-full py-2.5 rounded-xl bg-slate-950 hover:bg-slate-800 text-white text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer active:scale-[0.98]"
                  >
                    <span>Get Price Estimate</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
