import React from 'react';
import {
  TrendingUp,
  ShieldCheck,
  CheckCircle2,
  ArrowLeft
} from 'lucide-react';

export default function ValuationDossier({ prediction, onNewEstimate }) {
  if (!prediction) return null;

  const { price_prediction, logistic_regression, inputs } = prediction;
  const isHighValue = logistic_regression.binary.is_high_value;
  const areaSqft = Math.round(inputs.area_sqm * 10.7639);

  const renderSigmoidCurve = (zScore, prob) => {
    const width = 320;
    const height = 120;
    const padding = 24;

    const points = [];
    for (let z = -6; z <= 6; z += 0.2) {
      const sig = 1 / (1 + Math.exp(-z));
      const px = padding + ((z + 6) / 12) * (width - 2 * padding);
      const py = height - padding - sig * (height - 2 * padding);
      points.push(`${px},${py}`);
    }

    const clampedZ = Math.max(-6, Math.min(6, zScore || 0));
    const curX = padding + ((clampedZ + 6) / 12) * (width - 2 * padding);
    const curY = height - padding - ((prob || 50) / 100) * (height - 2 * padding);

    return (
      <svg className="w-full h-28 overflow-visible" viewBox={`0 0 ${width} ${height}`}>
        <line
          x1={padding}
          y1={height / 2}
          x2={width - padding}
          y2={height / 2}
          stroke="#cbd5e1"
          strokeDasharray="4"
          strokeWidth="1.5"
        />
        <text x={padding + 4} y={height / 2 - 5} fill="#64748b" fontSize="10" fontWeight="600">
          Threshold (P = 0.50)
        </text>

        <polyline
          fill="none"
          stroke="#0f172a"
          strokeWidth="2.5"
          points={points.join(' ')}
        />

        <circle cx={curX} cy={curY} r="7" fill="#0f172a" />
        <circle cx={curX} cy={curY} r="3" fill="#ffffff" />

        <text
          x={Math.min(curX + 10, width - 95)}
          y={Math.max(curY - 10, 16)}
          fill="#0f172a"
          fontWeight="bold"
          fontSize="11"
        >
          z = {zScore?.toFixed(2)} ({prob?.toFixed(1)}%)
        </text>
      </svg>
    );
  };

  return (
    <section id="valuation-section" className="px-4 py-4 space-y-4">
      {/* Back to Search */}
      {onNewEstimate && (
        <button
          type="button"
          onClick={onNewEstimate}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-950 cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Edit Property Details</span>
        </button>
      )}

      {/* Main Valuation Summary Card */}
      <div className="bg-white rounded-3xl border border-slate-200/90 shadow-lg p-5 space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-bold tracking-wider uppercase text-slate-500">
            Property Valuation Report
          </span>
          <span className="text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
            Live Market Data
          </span>
        </div>

        <div>
          <h2 className="text-xl font-extrabold text-slate-900 tracking-tight">
            {inputs.location} Residence
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            {inputs.size_bhk} BHK • {inputs.area_sqm} sqm ({areaSqft} sqft) • ₹{Math.round(inputs.land_rate_per_sqm).toLocaleString()}/sqm
          </p>
        </div>

        <div className="p-4 rounded-2xl bg-slate-950 text-white">
          <span className="text-[10px] font-semibold text-white/60 uppercase tracking-wider block">
            Estimated Market Value
          </span>
          <div className="text-3xl font-extrabold tracking-tight font-serif mt-0.5">
            {price_prediction.formatted_inr}
          </div>
          <span className="text-[11px] font-mono text-white/75 block mt-1">
            Range: ₹{price_prediction.price_range_lakhs[0]}L – ₹{price_prediction.price_range_lakhs[1]}L (±6%)
          </span>
        </div>

        {/* 3 Compact Summary Tiles */}
        <div className="grid grid-cols-1 gap-3">
          <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-between">
            <div>
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
                Land Component
              </span>
              <span className="text-xs text-slate-500">
                {inputs.area_sqm} sqm × ₹{Math.round(inputs.land_rate_per_sqm).toLocaleString()}
              </span>
            </div>
            <div className="text-base font-extrabold text-slate-900 font-serif">
              ₹{price_prediction.base_land_component_lakhs} L
            </div>
          </div>

          <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-between">
            <div>
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
                Price Bracket
              </span>
              <span className="text-xs text-slate-500">
                {logistic_regression.multiclass.confidence}% confidence
              </span>
            </div>
            <div className="text-sm font-extrabold text-slate-900 font-serif text-right">
              {logistic_regression.multiclass.predicted_tier}
            </div>
          </div>

          <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-between">
            <div>
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
                Value Category
              </span>
              <span className="text-xs text-slate-500">
                ≥ ₹1 Cr likelihood: {logistic_regression.binary.probability_high_value}%
              </span>
            </div>
            <div className="flex items-center gap-1.5 text-xs font-extrabold text-slate-900">
              <span
                className={`w-2 h-2 rounded-full ${
                  isHighValue ? 'bg-amber-500' : 'bg-emerald-500'
                }`}
              />
              <span>{isHighValue ? 'High-Value' : 'Affordable'}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Market Pricing Index (Logistic Regression Multi-Class) */}
      <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm p-5 space-y-3.5">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
            <TrendingUp className="w-4 h-4 text-slate-500" />
            <span>Market Pricing Index</span>
          </h3>
          <span className="text-[10px] font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded">
            4 Brackets
          </span>
        </div>

        <div className="space-y-3">
          {logistic_regression.multiclass.tiers.map((tier) => {
            const isWinner = tier.is_predicted;
            return (
              <div key={tier.tier_index} className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span
                    className={`flex items-center gap-1.5 ${
                      isWinner ? 'text-slate-950 font-bold' : 'text-slate-600 font-medium'
                    }`}
                  >
                    {isWinner && <CheckCircle2 className="w-3.5 h-3.5 text-slate-900" />}
                    <span>{tier.tier_name}</span>
                  </span>
                  <span className="font-mono font-bold text-slate-900">{tier.probability}%</span>
                </div>
                <div className="h-2 w-full bg-slate-200/80 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-700 ${
                      isWinner ? 'bg-slate-950' : 'bg-slate-400'
                    }`}
                    style={{ width: `${tier.probability}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Investment Confidence Score (Binary Logistic Regression Sigmoid) */}
      <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm p-5 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-slate-500" />
            <span>Investment Confidence</span>
          </h3>
          <span className="text-[10px] font-mono text-slate-500 bg-slate-100 px-2 py-0.5 rounded">
            z = {logistic_regression.binary.logit_z}
          </span>
        </div>

        <div className="bg-slate-50 p-2 rounded-2xl border border-slate-100">
          {renderSigmoidCurve(
            logistic_regression.binary.logit_z,
            logistic_regression.binary.probability_high_value
          )}
        </div>

        <div className="flex justify-between text-[11px] text-slate-500 font-mono">
          <span>Logit: {logistic_regression.binary.logit_z}</span>
          <span>σ(z) = 1 / (1 + e^-z)</span>
        </div>
      </div>
    </section>
  );
}
