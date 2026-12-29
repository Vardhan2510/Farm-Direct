import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  MapPinIcon,
  MagnifyingGlassIcon,
  ArrowPathIcon,
  CheckCircleIcon,
  ExclamationTriangleIcon,
  SparklesIcon,
  TruckIcon,
} from '@heroicons/react/24/outline';

/**
 * Standard known coordinates for Godavari Delta region localities
 */
const GODAVARI_LOCALITIES = [
  { name: 'Bhimavaram Hub', lat: 16.5449, lng: 81.5212, desc: 'Central Dispatch Depot (0 km)' },
  { name: 'JP Road, Bhimavaram', lat: 16.5460, lng: 81.5230, desc: 'Town Center (~1.8 km)' },
  { name: 'SRKR Engineering College', lat: 16.5370, lng: 81.5280, desc: 'Chinamiram Rd (~3.8 km)' },
  { name: 'Undi', lat: 16.5833, lng: 81.4667, desc: 'Godavari Delta (~7.5 km)' },
  { name: 'Palakollu', lat: 16.5200, lng: 81.7300, desc: 'Ksheerarama Hub (~18 km)' },
  { name: 'Tanuku', lat: 16.7565, lng: 81.6834, desc: 'East West Corridor (~24 km)' },
  { name: 'Narsapur', lat: 16.4333, lng: 81.7000, desc: 'Coastal Godavari (~22 km)' },
  { name: 'Tadepalligudem', lat: 16.8123, lng: 81.5273, desc: 'Highway Junction (~32 km)' },
  { name: 'Eluru', lat: 16.7107, lng: 81.0952, desc: 'District Capital (~65 km)' },
];

const DEFAULT_FACTORY = {
  name: 'Bhimavaram Central Agri Hub & Factory',
  latitude: 16.5449,
  longitude: 81.5212,
  address: 'Bhimavaram Central Depot, West Godavari',
};

/**
 * GoogleMapPicker Component
 *
 * Integrates Google Maps JavaScript API with Places Autocomplete, Geocoding,
 * GPS geolocation, and an interactive marker with distance visualization.
 * Features an intelligent fallback when API key is not yet configured or offline.
 */
export default function GoogleMapPicker({
  initialLatitude = 16.5449,
  initialLongitude = 81.5212,
  initialAddress = '',
  onLocationChange,
  distanceKm = null,
  deliveryCharge = null,
  isCalculating = false,
  factoryLocation = DEFAULT_FACTORY,
  className = '',
}) {
  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '';
  const mapContainerRef = useRef(null);
  const searchInputRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const customerMarkerRef = useRef(null);
  const factoryMarkerRef = useRef(null);
  const routePolylineRef = useRef(null);
  const autocompleteRef = useRef(null);

  const [mapStatus, setMapStatus] = useState('initializing'); // 'initializing' | 'ready' | 'fallback'
  const [statusMessage, setStatusMessage] = useState('');
  const [coords, setCoords] = useState({
    latitude: Number(initialLatitude) || 16.5449,
    longitude: Number(initialLongitude) || 81.5212,
  });
  const [searchQuery, setSearchQuery] = useState(initialAddress || '');
  const [isLocating, setIsLocating] = useState(false);
  const [gpsError, setGpsError] = useState('');

  // 1. Check & Load Google Maps JavaScript API
  useEffect(() => {
    if (!apiKey || apiKey.trim() === '' || apiKey === 'YOUR_GOOGLE_MAPS_API_KEY') {
      setMapStatus('fallback');
      setStatusMessage('Google Maps API key is in fallback/offline mode. You can pick locations using the interactive Godavari coordinate selector.');
      return;
    }

    if (window.google && window.google.maps) {
      setMapStatus('ready');
      return;
    }

    // Set auth failure hook
    window.gm_authFailure = () => {
      console.warn('Google Maps authentication failed - switching to interactive fallback mode.');
      setMapStatus('fallback');
      setStatusMessage('Google Maps authentication failed. Operating in fallback interactive mode.');
    };

    const scriptId = 'farmdirect-google-maps-script';
    let existingScript = document.getElementById(scriptId);

    if (!existingScript) {
      const script = document.createElement('script');
      script.id = scriptId;
      script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(apiKey)}&libraries=places,geometry`;
      script.async = true;
      script.defer = true;

      script.onload = () => {
        if (window.google && window.google.maps) {
          setMapStatus('ready');
        } else {
          setMapStatus('fallback');
        }
      };

      script.onerror = () => {
        console.warn('Failed to load Google Maps script from Google Cloud CDN. Using fallback.');
        setMapStatus('fallback');
        setStatusMessage('Google Maps CDN unreachable. Using fallback location selector.');
      };

      document.head.appendChild(script);
    } else {
      existingScript.addEventListener('load', () => setMapStatus('ready'));
      existingScript.addEventListener('error', () => setMapStatus('fallback'));
    }
  }, [apiKey]);

  // Reverse Geocoding helper using Google Geocoder
  const reverseGeocode = useCallback((lat, lng) => {
    if (!window.google || !window.google.maps || !window.google.maps.Geocoder) {
      return;
    }
    try {
      const geocoder = new window.google.maps.Geocoder();
      geocoder.geocode({ location: { lat, lng } }, (results, status) => {
        if (status === 'OK' && results && results[0]) {
          const res = results[0];
          let city = 'Bhimavaram';
          let state = 'Andhra Pradesh';
          let pincode = '';
          let route = '';
          let sublocality = '';

          for (const comp of res.address_components || []) {
            if (comp.types.includes('locality')) city = comp.long_name;
            if (comp.types.includes('administrative_area_level_1')) state = comp.long_name;
            if (comp.types.includes('postal_code')) pincode = comp.long_name;
            if (comp.types.includes('route')) route = comp.long_name;
            if (comp.types.includes('sublocality') || comp.types.includes('sublocality_level_1')) {
              sublocality = comp.long_name;
            }
          }

          const formatted = res.formatted_address || '';
          setSearchQuery(formatted);

          if (onLocationChange) {
            onLocationChange({
              latitude: lat,
              longitude: lng,
              address: formatted,
              addressLine1: sublocality ? `${sublocality}, ${route}`.trim() : route || formatted.split(',')[0],
              addressLine2: sublocality || '',
              city: city,
              state: state,
              pincode: pincode,
            });
          }
        }
      });
    } catch (err) {
      console.warn('Reverse geocoding error:', err);
    }
  }, [onLocationChange]);

  // 2. Initialize Google Map instance when ready
  useEffect(() => {
    if (mapStatus !== 'ready' || !mapContainerRef.current || !window.google || !window.google.maps) {
      return;
    }

    const factoryLat = factoryLocation?.latitude || 16.5449;
    const factoryLng = factoryLocation?.longitude || 81.5212;

    const mapOptions = {
      center: { lat: coords.latitude, lng: coords.longitude },
      zoom: 13,
      mapTypeControl: false,
      streetViewControl: false,
      fullscreenControl: false,
      zoomControl: true,
    };

    const map = new window.google.maps.Map(mapContainerRef.current, mapOptions);
    mapInstanceRef.current = map;

    // Factory / Hub Marker (Green)
    const factoryMarker = new window.google.maps.Marker({
      position: { lat: factoryLat, lng: factoryLng },
      map: map,
      title: factoryLocation?.name || 'Central Agri Hub',
      icon: {
        path: window.google.maps.SymbolPath.CIRCLE,
        scale: 9,
        fillColor: '#059669',
        fillOpacity: 1,
        strokeColor: '#ffffff',
        strokeWeight: 2.5,
      },
    });
    factoryMarkerRef.current = factoryMarker;

    // Customer Delivery Marker (Draggable Red Pin)
    const customerMarker = new window.google.maps.Marker({
      position: { lat: coords.latitude, lng: coords.longitude },
      map: map,
      draggable: true,
      title: 'Your Delivery Location',
      animation: window.google.maps.Animation.DROP,
    });
    customerMarkerRef.current = customerMarker;

    // Route Polyline
    const routeLine = new window.google.maps.Polyline({
      path: [
        { lat: factoryLat, lng: factoryLng },
        { lat: coords.latitude, lng: coords.longitude },
      ],
      geodesic: true,
      strokeColor: '#10b981',
      strokeOpacity: 0.8,
      strokeWeight: 3,
      map: map,
    });
    routePolylineRef.current = routeLine;

    // Marker drag event
    customerMarker.addListener('dragend', () => {
      const pos = customerMarker.getPosition();
      const newLat = Math.round(pos.lat() * 10000) / 10000;
      const newLng = Math.round(pos.lng() * 10000) / 10000;
      setCoords({ latitude: newLat, longitude: newLng });
      routeLine.setPath([
        { lat: factoryLat, lng: factoryLng },
        { lat: newLat, lng: newLng },
      ]);
      reverseGeocode(newLat, newLng);
    });

    // Map click event
    map.addListener('click', (e) => {
      const newLat = Math.round(e.latLng.lat() * 10000) / 10000;
      const newLng = Math.round(e.latLng.lng() * 10000) / 10000;
      customerMarker.setPosition({ lat: newLat, lng: newLng });
      setCoords({ latitude: newLat, longitude: newLng });
      routeLine.setPath([
        { lat: factoryLat, lng: factoryLng },
        { lat: newLat, lng: newLng },
      ]);
      reverseGeocode(newLat, newLng);
    });

    // Places Autocomplete
    if (searchInputRef.current && window.google.maps.places) {
      try {
        const autocomplete = new window.google.maps.places.Autocomplete(searchInputRef.current, {
          componentRestrictions: { country: 'in' },
          fields: ['geometry', 'formatted_address', 'address_components', 'name'],
        });

        autocomplete.addListener('place_changed', () => {
          const place = autocomplete.getPlace();
          if (!place.geometry || !place.geometry.location) {
            return;
          }

          const newLat = Math.round(place.geometry.location.lat() * 10000) / 10000;
          const newLng = Math.round(place.geometry.location.lng() * 10000) / 10000;

          setCoords({ latitude: newLat, longitude: newLng });
          map.setCenter({ lat: newLat, lng: newLng });
          map.setZoom(15);
          customerMarker.setPosition({ lat: newLat, lng: newLng });
          routeLine.setPath([
            { lat: factoryLat, lng: factoryLng },
            { lat: newLat, lng: newLng },
          ]);

          let city = 'Bhimavaram';
          let state = 'Andhra Pradesh';
          let pincode = '';
          let route = '';
          let sublocality = '';

          for (const comp of place.address_components || []) {
            if (comp.types.includes('locality')) city = comp.long_name;
            if (comp.types.includes('administrative_area_level_1')) state = comp.long_name;
            if (comp.types.includes('postal_code')) pincode = comp.long_name;
            if (comp.types.includes('route')) route = comp.long_name;
            if (comp.types.includes('sublocality') || comp.types.includes('sublocality_level_1')) {
              sublocality = comp.long_name;
            }
          }

          const formatted = place.formatted_address || place.name || '';
          setSearchQuery(formatted);

          if (onLocationChange) {
            onLocationChange({
              latitude: newLat,
              longitude: newLng,
              address: formatted,
              addressLine1: sublocality ? `${sublocality}, ${route}`.trim() : route || formatted.split(',')[0],
              addressLine2: sublocality || '',
              city: city,
              state: state,
              pincode: pincode,
            });
          }
        });

        autocompleteRef.current = autocomplete;
      } catch (acErr) {
        console.warn('Autocomplete init error:', acErr);
      }
    }
  }, [mapStatus, reverseGeocode, factoryLocation, onLocationChange]);

  // Handle GPS Current Location
  const handleUseCurrentLocation = () => {
    if (!navigator.geolocation) {
      setGpsError('Geolocation is not supported by your browser.');
      return;
    }

    setIsLocating(true);
    setGpsError('');

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setIsLocating(false);
        const lat = Math.round(position.coords.latitude * 10000) / 10000;
        const lng = Math.round(position.coords.longitude * 10000) / 10000;

        setCoords({ latitude: lat, longitude: lng });

        if (mapInstanceRef.current && customerMarkerRef.current) {
          mapInstanceRef.current.setCenter({ lat, lng });
          mapInstanceRef.current.setZoom(15);
          customerMarkerRef.current.setPosition({ lat, lng });

          const factoryLat = factoryLocation?.latitude || 16.5449;
          const factoryLng = factoryLocation?.longitude || 81.5212;
          if (routePolylineRef.current) {
            routePolylineRef.current.setPath([
              { lat: factoryLat, lng: factoryLng },
              { lat, lng },
            ]);
          }
        }

        if (window.google && window.google.maps) {
          reverseGeocode(lat, lng);
        } else {
          const locName = `Current Location (${lat}, ${lng})`;
          setSearchQuery(locName);
          if (onLocationChange) {
            onLocationChange({
              latitude: lat,
              longitude: lng,
              address: locName,
              addressLine1: 'GPS Located Delivery Point',
              city: 'Bhimavaram',
              state: 'Andhra Pradesh',
              pincode: '534202',
            });
          }
        }
      },
      (error) => {
        setIsLocating(false);
        let msg = 'Unable to retrieve your location.';
        if (error.code === error.PERMISSION_DENIED) {
          msg = 'Location permission denied. Please click on the map or pick a locality below.';
        } else if (error.code === error.TIMEOUT) {
          msg = 'Location request timed out. Please select location manually.';
        }
        setGpsError(msg);
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  // Preset location selector
  const handleSelectPreset = (preset) => {
    const lat = preset.lat;
    const lng = preset.lng;
    setCoords({ latitude: lat, longitude: lng });
    setSearchQuery(preset.name);
    setGpsError('');

    if (mapInstanceRef.current && customerMarkerRef.current) {
      mapInstanceRef.current.setCenter({ lat, lng });
      customerMarkerRef.current.setPosition({ lat, lng });

      const factoryLat = factoryLocation?.latitude || 16.5449;
      const factoryLng = factoryLocation?.longitude || 81.5212;
      if (routePolylineRef.current) {
        routePolylineRef.current.setPath([
          { lat: factoryLat, lng: factoryLng },
          { lat, lng },
        ]);
      }
    }

    if (onLocationChange) {
      onLocationChange({
        latitude: lat,
        longitude: lng,
        address: `${preset.name}, West Godavari, Andhra Pradesh`,
        addressLine1: preset.name,
        addressLine2: 'Godavari Cluster',
        city: preset.name.includes('Bhimavaram') ? 'Bhimavaram' : preset.name.split(' ')[0],
        state: 'Andhra Pradesh',
        pincode: '534202',
      });
    }
  };

  return (
    <div className={`bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs ${className}`}>
      {/* Header */}
      <div className="p-4 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-gradient-to-r from-emerald-50/40 via-white to-slate-50/50">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center shadow-xs">
            <MapPinIcon className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <span>Pinpoint Delivery Location</span>
              <span className="text-[10px] bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded-full">
                Google Maps
              </span>
            </h3>
            <p className="text-xs text-slate-500">
              Click or drag the pin to calculate accurate road distance & delivery fee
            </p>
          </div>
        </div>

        {/* GPS Button */}
        <button
          type="button"
          onClick={handleUseCurrentLocation}
          disabled={isLocating}
          className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-bold text-emerald-700 bg-white border border-emerald-300 rounded-xl hover:bg-emerald-50 shadow-2xs transition-all active:scale-95 disabled:opacity-50 cursor-pointer shrink-0"
        >
          {isLocating ? (
            <ArrowPathIcon className="w-3.5 h-3.5 animate-spin text-emerald-600" />
          ) : (
            <SparklesIcon className="w-3.5 h-3.5 text-emerald-600" />
          )}
          <span>{isLocating ? 'Detecting GPS...' : 'Use My Current Location'}</span>
        </button>
      </div>

      {/* Search Input Bar */}
      <div className="p-3 bg-slate-50 border-b border-slate-100">
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
            <MagnifyingGlassIcon className="h-4 w-4" />
          </div>
          <input
            ref={searchInputRef}
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search street, colony, or landmark (e.g., Someswara Temple, JP Road, Bhimavaram)..."
            className="w-full pl-9 pr-24 py-2 text-xs sm:text-sm bg-white border border-slate-300 rounded-xl shadow-2xs focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all placeholder:text-slate-400"
          />
          {mapStatus === 'fallback' && (
            <button
              type="button"
              onClick={() => {
                if (searchQuery.trim() && onLocationChange) {
                  onLocationChange({
                    latitude: coords.latitude,
                    longitude: coords.longitude,
                    address: searchQuery,
                    addressLine1: searchQuery,
                    city: 'Bhimavaram',
                    state: 'Andhra Pradesh',
                  });
                }
              }}
              className="absolute inset-y-1 right-1 px-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold rounded-lg transition-colors cursor-pointer"
            >
              Update
            </button>
          )}
        </div>

        {gpsError && (
          <div className="mt-2 text-xs text-amber-700 bg-amber-50 p-2 rounded-lg border border-amber-200 flex items-center gap-1.5">
            <ExclamationTriangleIcon className="w-4 h-4 shrink-0" />
            <span>{gpsError}</span>
          </div>
        )}
      </div>

      {/* Map Display Viewport */}
      {mapStatus === 'ready' ? (
        <div className="relative">
          <div ref={mapContainerRef} className="w-full h-64 sm:h-72 bg-slate-100" />

          {/* Floating Map Legend Chip */}
          <div className="absolute top-2 left-2 bg-white/95 backdrop-blur-xs border border-slate-200 px-2.5 py-1.5 rounded-lg shadow-sm text-[11px] space-y-0.5 pointer-events-none">
            <div className="flex items-center gap-1.5 font-bold text-slate-700">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-600 inline-block" />
              <span>Agri Hub: Bhimavaram Depot</span>
            </div>
            <div className="flex items-center gap-1.5 font-bold text-red-600">
              <span className="w-2.5 h-2.5 rounded-full bg-red-500 inline-block" />
              <span>Delivery Pin (Drag or Click)</span>
            </div>
          </div>
        </div>
      ) : (
        /* Interactive Fallback Mode Viewport */
        <div className="p-4 space-y-3 bg-gradient-to-b from-slate-50 to-white">
          {statusMessage && (
            <div className="text-[11px] text-slate-600 bg-emerald-50/70 border border-emerald-200 p-2 rounded-xl flex items-start gap-2">
              <CheckCircleIcon className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <div>
                <span className="font-bold text-emerald-900 block">Interactive Location Picker Active</span>
                <span>Select a delivery town or enter precise coordinates below. Distance calculation is computed live on the backend.</span>
              </div>
            </div>
          )}

          {/* Fallback Graphic Simulation Map */}
          <div className="relative w-full h-44 bg-emerald-950/5 border border-emerald-200/80 rounded-xl overflow-hidden flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-[radial-gradient(#10b981_1px,transparent_1px)] [background-size:16px_16px] opacity-25" />

            {/* Hub Node */}
            <div className="absolute left-8 top-1/2 -translate-y-1/2 flex flex-col items-center text-center">
              <div className="w-8 h-8 rounded-full bg-emerald-600 text-white flex items-center justify-center shadow-md ring-4 ring-emerald-100">
                <TruckIcon className="w-4 h-4" />
              </div>
              <span className="text-[10px] font-extrabold text-emerald-900 mt-1 bg-white/90 px-1.5 py-0.5 rounded shadow-2xs border border-emerald-200">
                Factory Hub
              </span>
            </div>

            {/* Route Line Indicator */}
            <div className="w-1/2 border-t-2 border-dashed border-emerald-500 relative">
              <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-white px-2 py-0.5 rounded-full border border-emerald-300 shadow-2xs text-[10px] font-bold text-emerald-800">
                {distanceKm !== null ? `${Number(distanceKm).toFixed(1)} km` : 'Live Route'}
              </div>
            </div>

            {/* Delivery Pin Node */}
            <div className="absolute right-8 top-1/2 -translate-y-1/2 flex flex-col items-center text-center animate-bounce">
              <div className="w-8 h-8 rounded-full bg-red-600 text-white flex items-center justify-center shadow-md ring-4 ring-red-100">
                <MapPinIcon className="w-4 h-4" />
              </div>
              <span className="text-[10px] font-extrabold text-red-900 mt-1 bg-white/90 px-1.5 py-0.5 rounded shadow-2xs border border-red-200 max-w-[100px] truncate">
                {searchQuery || 'Delivery Pin'}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Preset Godavari Town Pills */}
      <div className="p-3 bg-white border-t border-slate-100 space-y-2">
        <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
          Quick Godavari Delta Localities:
        </span>
        <div className="flex flex-wrap gap-1.5">
          {GODAVARI_LOCALITIES.map((loc) => {
            const isSelected =
              Math.abs(coords.latitude - loc.lat) < 0.005 &&
              Math.abs(coords.longitude - loc.lng) < 0.005;
            return (
              <button
                key={loc.name}
                type="button"
                onClick={() => handleSelectPreset(loc)}
                className={`px-2.5 py-1 text-xs rounded-lg font-medium transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-emerald-600 text-white shadow-xs font-bold'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200/80 hover:text-slate-900'
                }`}
              >
                {loc.name}
              </button>
            );
          })}
        </div>
      </div>

      {/* Bottom Coordinates & Live Delivery Fee Banner */}
      <div className="p-3.5 bg-slate-900 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-3">
          <div className="w-7 h-7 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-mono font-bold shrink-0">
            GPS
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-white">Selected Coordinates:</span>
              <span className="font-mono text-emerald-300 font-semibold">
                {coords.latitude.toFixed(4)}, {coords.longitude.toFixed(4)}
              </span>
            </div>
            <span className="text-[11px] text-slate-400 block truncate max-w-xs sm:max-w-md">
              {searchQuery || 'Bhimavaram Central Godavari Hub'}
            </span>
          </div>
        </div>

        {/* Live Distance & Fee Chips */}
        <div className="flex items-center gap-2 self-end sm:self-auto">
          <div className="text-right bg-slate-800/80 px-2.5 py-1 rounded-lg border border-slate-700">
            <span className="text-[10px] text-slate-400 block">Calculated Road Distance</span>
            <span className="font-bold text-white">
              {isCalculating ? (
                <span className="text-emerald-400 animate-pulse">Calculating...</span>
              ) : distanceKm !== null && distanceKm !== undefined ? (
                `${Number(distanceKm).toFixed(1)} km`
              ) : (
                '--'
              )}
            </span>
          </div>

          <div className="text-right bg-emerald-950/80 border border-emerald-700/60 px-2.5 py-1 rounded-lg">
            <span className="text-[10px] text-emerald-300 block font-semibold">Delivery Charge</span>
            <span className="font-extrabold text-emerald-400 text-sm">
              {deliveryCharge === 0 ? (
                <span className="text-emerald-300">FREE (≤ 5km)</span>
              ) : deliveryCharge !== null && deliveryCharge !== undefined ? (
                `₹${deliveryCharge}`
              ) : (
                '--'
              )}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
