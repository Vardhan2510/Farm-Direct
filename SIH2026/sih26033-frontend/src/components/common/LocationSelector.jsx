import React, { useState } from 'react';

const BHIMAVARAM_LOCATIONS = [
  { name: 'Bhimavaram', desc: 'Central Hub (Andhra Pradesh)' },
  { name: 'Palakollu', desc: '18 km from Bhimavaram' },
  { name: 'Tanuku', desc: '32 km from Bhimavaram' },
  { name: 'Narsapur', desc: '30 km from Bhimavaram' },
  { name: 'Tadepalligudem', desc: '35 km from Bhimavaram' },
  { name: 'Eluru', desc: '75 km from Bhimavaram' },
  { name: 'Amalapuram', desc: '48 km from Bhimavaram' },
  { name: 'Attili', desc: '14 km from Bhimavaram' },
  { name: 'Undi', desc: '10 km from Bhimavaram' },
  { name: 'Palakol', desc: '19 km from Bhimavaram' },
];

const RADIUS_OPTIONS = ['5km', '10km', '15km', '25km'];

/**
 * LocationSelector component
 *
 * @param {Object} props
 * @param {string | { location: string, radius: string }} [props.value='Bhimavaram'] - Current selected location or object with location and radius
 * @param {(val: string | { location: string, radius: string }, radius?: string) => void} props.onChange - Selection change callback
 * @param {string} [props.label='Select Location'] - Label for selector
 * @param {string} [props.className=''] - Additional custom container classes
 */
export default function LocationSelector({
  value = 'Bhimavaram',
  onChange,
  label = 'Select Location',
  className = '',
}) {
  const isObjectValue = typeof value === 'object' && value !== null;
  const [internalLoc, setInternalLoc] = useState('Bhimavaram');
  const [internalRadius, setInternalRadius] = useState('10km');

  const selectedLocation = isObjectValue
    ? value.location || 'Bhimavaram'
    : value || internalLoc;

  const selectedRadius = isObjectValue
    ? value.radius || '10km'
    : internalRadius;

  const handleLocationChange = (newLocation) => {
    setInternalLoc(newLocation);
    if (onChange) {
      if (isObjectValue) {
        onChange({ location: newLocation, radius: selectedRadius });
      } else {
        onChange(newLocation, selectedRadius);
      }
    }
  };

  const handleRadiusChange = (newRadius) => {
    setInternalRadius(newRadius);
    if (onChange) {
      if (isObjectValue) {
        onChange({ location: selectedLocation, radius: newRadius });
      } else {
        onChange(selectedLocation, newRadius);
      }
    }
  };

  return (
    <div className={`space-y-2 ${className}`}>
      {label && (
        <div className="flex items-center justify-between">
          <label className="text-xs sm:text-sm font-semibold text-slate-700 flex items-center gap-1.5">
            <svg
              className="w-4 h-4 text-farm-600"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth="2"
              stroke="currentColor"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z"
              />
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z"
              />
            </svg>
            <span>{label}</span>
          </label>
          <span className="text-[11px] font-medium text-farm-700 bg-farm-50 px-2 py-0.5 rounded-full border border-farm-200">
            West Godavari, AP
          </span>
        </div>
      )}

      <div className="flex flex-col sm:flex-row gap-2">
        {/* Village / Town Dropdown */}
        <div className="relative flex-1">
          <select
            value={selectedLocation}
            onChange={(e) => handleLocationChange(e.target.value)}
            aria-label="Village or Town"
            className="w-full appearance-none pl-3.5 pr-8 py-2 text-sm bg-white border border-slate-300 rounded-xl text-slate-800 shadow-sm focus:outline-none focus:ring-2 focus:ring-farm-200 focus:border-farm-500 transition-all cursor-pointer"
          >
            {BHIMAVARAM_LOCATIONS.map((loc) => (
              <option key={loc.name} value={loc.name}>
                {loc.name} {loc.name === 'Bhimavaram' ? '(Hub)' : ''}
              </option>
            ))}
          </select>

          <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2.5 text-slate-400" aria-hidden="true">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
            </svg>
          </div>
        </div>

        {/* Radius Segmented Controls */}
        <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl shrink-0" role="radiogroup" aria-label="Search Radius">
          {RADIUS_OPTIONS.map((radius) => {
            const isSelected = selectedRadius === radius;
            return (
              <button
                key={radius}
                type="button"
                role="radio"
                aria-checked={isSelected}
                onClick={() => handleRadiusChange(radius)}
                className={`
                  px-2.5 py-1 text-xs font-semibold rounded-lg transition-all duration-150
                  ${
                    isSelected
                      ? 'bg-farm-600 text-white shadow-sm'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
                  }
                `}
              >
                {radius}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
