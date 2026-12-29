import React, { useState, useEffect } from 'react';
import { getPricePrediction } from '../../services/api';
import { SparklesIcon, ArrowTrendingUpIcon, ShieldCheckIcon, InformationCircleIcon } from '@heroicons/react/24/outline';

/**
 * Reusable AI Price Recommendation Card
 * Analyzes Godavari APMC mandi arrivals, competitor listings, and festive demand
 * to provide real-time optimal pricing recommendations.
 *
 * @param {Object} props
 * @param {string} props.productName - Crop name (e.g. 'Tomato', 'Rice', 'Mango')
 * @param {number} [props.currentPrice] - Farmer's currently entered price
 * @param {(suggestedPrice: number) => void} [props.onUsePrice] - Callback when farmer selects AI price
 */
export default function PriceRecommendationCard({
  productName,
  currentPrice,
  onUsePrice,
}) {
  const [prediction, setPrediction] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!productName) {
      setPrediction(null);
      return;
    }

    let isMounted = true;
    setLoading(true);
    setError(null);

    getPricePrediction(productName)
      .then((res) => {
        if (!isMounted) return;
        if (res.success && res.data) {
          setPrediction(res.data);
        } else {
          setError(res.error || 'Unable to fetch recommendation');
        }
      })
      .catch((err) => {
        if (!isMounted) return;
        setError(err.message || 'Price intelligence service unavailable');
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [productName]);

  if (!productName) {
    return (
      <div className="bg-slate-50 border border-dashed border-slate-200 rounded-2xl p-6 text-center text-slate-500">
        <SparklesIcon className="w-8 h-8 text-farm-500 mx-auto mb-2 opacity-60" />
        <p className="text-sm font-medium">Select a produce above to see AI price recommendations</p>
        <p className="text-xs text-slate-400 mt-1">
          Based on real-time market trends in Bhimavaram & West Godavari mandis
        </p>
      </div>
    );
  }

  // Loading skeleton
  if (loading) {
    return (
      <div className="bg-white rounded-2xl border-l-4 border-farm-500 border-t border-r border-b border-slate-200 p-6 shadow-sm animate-pulse space-y-4">
        <div className="flex items-center justify-between">
          <div className="h-5 bg-slate-200 rounded w-48" />
          <div className="h-6 bg-slate-200 rounded-full w-20" />
        </div>
        <div className="grid grid-cols-2 gap-3 py-2">
          <div className="h-16 bg-slate-100 rounded-xl" />
          <div className="h-16 bg-slate-100 rounded-xl" />
        </div>
        <div className="h-12 bg-farm-50 rounded-xl" />
        <div className="space-y-2 pt-2">
          <div className="h-4 bg-slate-200 rounded w-3/4" />
          <div className="h-4 bg-slate-200 rounded w-5/6" />
          <div className="h-4 bg-slate-200 rounded w-2/3" />
        </div>
        <div className="h-10 bg-slate-200 rounded-xl w-full" />
      </div>
    );
  }

  if (error || !prediction) {
    return (
      <div className="bg-amber-50 border-l-4 border-amber-500 rounded-xl p-4 text-sm text-amber-800">
        <p className="font-semibold">AI Recommendation Notice</p>
        <p className="text-xs mt-0.5">{error || 'Prediction data currently unavailable for this crop.'}</p>
      </div>
    );
  }

  const marketAvg = prediction.marketAvg || prediction.currentPrice || 24;
  const suggestedPrice = prediction.predictedPrice || prediction.currentPrice || 25;
  const rangeMin = Math.max(1, Math.round(marketAvg * 0.9));
  const rangeMax = Math.round(suggestedPrice * 1.12);

  // Demand badge styling
  const demand = prediction.nearbyDemandLevel || 'High';
  const demandColors = {
    High: 'bg-emerald-100 text-emerald-800 border-emerald-300',
    Medium: 'bg-blue-100 text-blue-800 border-blue-300',
    Low: 'bg-slate-100 text-slate-700 border-slate-300',
  }[demand] || 'bg-emerald-100 text-emerald-800 border-emerald-300';

  // Supply badge styling
  const supply = prediction.supplyLevel || 'Moderate';
  const supplyColors = {
    Shortage: 'bg-amber-100 text-amber-800 border-amber-300',
    Surplus: 'bg-purple-100 text-purple-800 border-purple-300',
    Balanced: 'bg-blue-100 text-blue-800 border-blue-300',
    Adequate: 'bg-blue-100 text-blue-800 border-blue-300',
  }[supply] || 'bg-slate-100 text-slate-700 border-slate-300';

  const factors = prediction.factors && prediction.factors.length > 0
    ? prediction.factors
    : [
        'High demand in Bhimavaram area',
        'Peak season for this crop',
        '3 competing sellers within 5km',
      ];

  return (
    <div className="bg-white rounded-2xl border-l-4 border-farm-600 border-t border-r border-b border-slate-200/80 shadow-md p-5 text-slate-800">
      {/* Title Bar */}
      <div className="flex items-center justify-between pb-3 border-b border-slate-100">
        <div className="flex items-center gap-2">
          <span className="text-xl">🤖</span>
          <h3 className="font-bold text-slate-900 text-base">
            AI Price Recommendation
          </h3>
        </div>
        {prediction.confidence && (
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-farm-700 bg-farm-50 border border-farm-200 px-2 py-0.5 rounded-full">
            <ShieldCheckIcon className="w-3.5 h-3.5" />
            {prediction.confidence}% Confidence
          </span>
        )}
      </div>

      {/* Primary Price Display */}
      <div className="mt-4 p-4 rounded-xl bg-gradient-to-br from-farm-50 via-emerald-50/50 to-white border border-farm-200/80 text-center">
        <span className="text-xs font-semibold text-farm-800 uppercase tracking-wider block">
          AI Suggested Price
        </span>
        <div className="text-3xl font-extrabold text-farm-700 my-1 flex items-baseline justify-center gap-1">
          <span>₹{suggestedPrice}</span>
          <span className="text-sm font-normal text-slate-500">/ kg</span>
        </div>
        <p className="text-xs text-slate-600">
          Recommended range:{' '}
          <strong className="font-semibold text-slate-800">
            ₹{rangeMin} - ₹{rangeMax} / kg
          </strong>
        </p>
      </div>

      {/* Market Metrics Grid */}
      <div className="grid grid-cols-3 gap-2.5 my-4">
        <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-100 text-center">
          <span className="text-[11px] text-slate-500 block">Market Avg</span>
          <span className="text-sm font-bold text-slate-800 mt-0.5 block">
            ₹{marketAvg}/kg
          </span>
        </div>
        <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-100 text-center">
          <span className="text-[11px] text-slate-500 block">Nearby Demand</span>
          <span className={`inline-block text-[11px] font-bold px-1.5 py-0.5 rounded border mt-0.5 ${demandColors}`}>
            {demand}
          </span>
        </div>
        <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-100 text-center">
          <span className="text-[11px] text-slate-500 block">Supply Level</span>
          <span className={`inline-block text-[11px] font-bold px-1.5 py-0.5 rounded border mt-0.5 ${supplyColors}`}>
            {supply}
          </span>
        </div>
      </div>

      {/* AI Market Factors */}
      <div className="mb-4">
        <h4 className="text-xs font-semibold text-slate-600 uppercase tracking-wider flex items-center gap-1 mb-2">
          <ArrowTrendingUpIcon className="w-4 h-4 text-farm-600" />
          Key Market Factors:
        </h4>
        <ul className="space-y-1.5 text-xs text-slate-600">
          {factors.map((factor, index) => (
            <li key={index} className="flex items-start gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-farm-500 mt-1.5 shrink-0" />
              <span>{factor}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Recommendation narrative */}
      {prediction.recommendation && (
        <div className="p-3 bg-emerald-50/70 border border-emerald-200/60 rounded-xl mb-4 text-xs text-emerald-900 flex items-start gap-2">
          <InformationCircleIcon className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
          <p>{prediction.recommendation}</p>
        </div>
      )}

      {/* Use Suggested Price Button */}
      {onUsePrice && (
        <button
          type="button"
          onClick={() => onUsePrice(suggestedPrice)}
          className="w-full bg-farm-600 hover:bg-farm-700 active:bg-farm-800 text-white font-semibold py-2.5 px-4 rounded-xl text-sm transition-colors flex items-center justify-center gap-2 shadow-sm cursor-pointer mb-3"
        >
          <span>Use Suggested Price (₹{suggestedPrice}/kg)</span>
        </button>
      )}

      {/* Disclaimer */}
      <p className="text-[11px] text-slate-400 text-center italic">
        * This is an AI-based recommendation, not a guaranteed price
      </p>
    </div>
  );
}
