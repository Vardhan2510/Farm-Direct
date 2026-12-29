import React from 'react';
import { Link } from 'react-router-dom';

/**
 * FarmDirect Marketplace - Landing Page
 * Rooted in Bhimavaram, West Godavari District, Andhra Pradesh
 */
export default function LandingPage() {
  const steps = [
    {
      step: '01',
      title: 'Farmers List Produce',
      icon: '👨‍🌾',
      desc: 'Farmers list their fresh harvest directly on the platform with fair price discovery and zero middlemen.',
      badge: 'Step 1',
    },
    {
      step: '02',
      title: 'Smart Matching',
      icon: '🤝',
      desc: 'AI matches demand with nearby farmers for best prices, optimizing orders across households and institutions.',
      badge: 'Step 2',
    },
    {
      step: '03',
      title: 'Direct Delivery',
      icon: '🚚',
      desc: 'Optimized logistics delivers fresh produce to your door within 24 hours of harvest from Godavari fields.',
      badge: 'Step 3',
    },
  ];

  const features = [
    {
      title: 'Fair Prices',
      icon: '💰',
      desc: 'Transparent pricing with 80% going directly to farmers, cutting out exploitative middlemen and trader cuts.',
      color: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    },
    {
      title: 'Fresh Produce',
      icon: '🥬',
      desc: 'Farm-fresh vegetables and fruits harvested within 24 hours, delivered crisp and nutrient-rich.',
      color: 'bg-farm-50 text-farm-700 border-farm-200',
    },
    {
      title: 'Smart Logistics',
      icon: '🚚',
      desc: 'Grouped delivery saves cost and reduces carbon footprint across rural collection corridors and urban routes.',
      color: 'bg-blue-50 text-blue-700 border-blue-200',
    },
    {
      title: 'Voice Listing',
      icon: '🎙️',
      desc: 'Farmers can list produce using simple voice commands in Telugu and Hindi without complex app typing.',
      color: 'bg-amber-50 text-amber-700 border-amber-200',
    },
  ];

  const stats = [
    { value: '500+', label: 'Farmers', sub: 'Across Godavari Delta' },
    { value: '10,000+', label: 'Deliveries', sub: 'Completed on Time' },
    { value: '₹2.5 Cr', label: 'Farmer Earnings', sub: 'Direct Bank Transfers' },
    { value: '30%', label: 'Cost Savings', sub: 'For Urban Consumers' },
  ];

  const roles = [
    {
      role: 'For Farmers',
      emoji: '👨‍🌾',
      tagline: 'Empowering cultivators with direct market reach',
      points: [
        'Guaranteed transparent payments within 24-48 hours',
        'AI mandi price guidance and harvest demand forecasting',
        'Free doorstep batch pickup & collection aggregation',
        'Multilingual voice listing in Telugu & Hindi',
      ],
      ctaText: 'Access Farmer Portal',
      linkTo: '/auth/login',
      accent: 'border-farm-200 hover:border-farm-500 hover:shadow-farm-500/10',
      badgeColor: 'bg-farm-100 text-farm-800',
    },
    {
      role: 'For Consumers',
      emoji: '🛒',
      tagline: 'Farm-fresh nutrition directly on your dining table',
      points: [
        'Harvest-to-door delivery within 24 hours of cutting',
        'Traceability back to individual West Godavari farmers',
        '30% lower prices compared to traditional supermarkets',
        'Daily morning and evening delivery time slots',
      ],
      ctaText: 'Shop as Consumer',
      linkTo: '/auth/login',
      accent: 'border-emerald-200 hover:border-emerald-500 hover:shadow-emerald-500/10',
      badgeColor: 'bg-emerald-100 text-emerald-800',
    },
    {
      role: 'For Bulk Buyers',
      emoji: '🏪',
      tagline: 'Reliable supply chain for restaurants, hostels & marts',
      points: [
        'Bulk contracts with verified producer cooperatives',
        'Automated demand-to-farmer algorithmic matching',
        'Grade-A quality certification and digital invoicing',
        'Pooled delivery corridors reducing freight charges',
      ],
      ctaText: 'Enter Bulk Marketplace',
      linkTo: '/auth/login',
      accent: 'border-earth-200 hover:border-earth-500 hover:shadow-earth-500/10',
      badgeColor: 'bg-amber-100 text-amber-800',
    },
  ];

  return (
    <div className="w-full bg-white text-slate-900 selection:bg-farm-200 selection:text-farm-900">
      {/* ========================================================================= */}
      {/* 1. HERO SECTION */}
      {/* ========================================================================= */}
      <section className="relative overflow-hidden bg-gradient-to-b from-farm-50 via-white to-white pt-12 pb-20 md:pt-20 md:pb-28 border-b border-slate-100 animate-fade-in">
        {/* Subtle decorative background circles */}
        <div className="absolute top-0 right-0 -mr-24 -mt-24 w-96 h-96 rounded-full bg-farm-200/40 blur-3xl pointer-events-none" />
        <div className="absolute bottom-10 left-0 -ml-24 w-80 h-80 rounded-full bg-amber-100/40 blur-3xl pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
            
            {/* Left Column: Headings and CTAs */}
            <div className="lg:col-span-7 text-center lg:text-left space-y-6">
              {/* Region and live tag */}
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-farm-100/80 border border-farm-200 text-farm-800 text-xs sm:text-sm font-semibold shadow-xs">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-farm-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-farm-600" />
                </span>
                <span>West Godavari Agri Hub · Bhimavaram, AP</span>
              </div>

              {/* Main Headline */}
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-slate-900 tracking-tight leading-[1.15]">
                Fresh from <span className="text-farm-600">Farm</span> to Your <span className="text-emerald-700">Home</span>
              </h1>

              {/* Subtext */}
              <p className="text-lg sm:text-xl text-slate-600 max-w-2xl mx-auto lg:mx-0 font-normal leading-relaxed">
                Connecting farmers directly to households. Fair prices, fresh produce, smarter logistics.
              </p>

              {/* CTA Buttons */}
              <div className="pt-2 flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4">
                <Link
                  to="/auth/login"
                  className="w-full sm:w-auto inline-flex items-center justify-center px-8 py-3.5 text-base font-bold text-white bg-farm-600 hover:bg-farm-700 active:bg-farm-800 rounded-xl shadow-lg shadow-farm-600/25 transition-all duration-200 hover:-translate-y-0.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-farm-500 focus-visible:ring-offset-2"
                >
                  <span className="mr-2">🛒</span>
                  Shop Fresh Produce
                </Link>

                <Link
                  to="/auth/login"
                  className="w-full sm:w-auto inline-flex items-center justify-center px-8 py-3.5 text-base font-bold text-slate-700 hover:text-farm-700 bg-white hover:bg-farm-50/80 active:bg-farm-100 border border-slate-300 hover:border-farm-300 rounded-xl shadow-sm transition-all duration-200 hover:-translate-y-0.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-farm-500 focus-visible:ring-offset-2"
                >
                  <span className="mr-2">👨‍🌾</span>
                  I'm a Farmer
                </Link>
              </div>

              {/* Trust signals */}
              <div className="pt-4 flex flex-wrap items-center justify-center lg:justify-start gap-6 text-xs sm:text-sm text-slate-500 font-medium">
                <div className="flex items-center gap-2">
                  <span className="text-farm-600 font-bold">✓</span>
                  <span>Zero Middleman Markup</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-farm-600 font-bold">✓</span>
                  <span>Harvested Within 24 Hours</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-farm-600 font-bold">✓</span>
                  <span>UPI & Cash on Delivery</span>
                </div>
              </div>
            </div>

            {/* Right Column: Large emoji/illustration area with 🌾🥬🍅🌽 */}
            <div className="lg:col-span-5 flex justify-center">
              <div className="relative w-full max-w-md">
                {/* Visual backdrop card with layered badges */}
                <div className="relative rounded-3xl bg-gradient-to-br from-farm-50 via-emerald-100/50 to-amber-50 p-8 sm:p-10 border-2 border-farm-200/60 shadow-xl shadow-farm-900/5 text-center overflow-hidden">
                  
                  {/* Decorative background rays */}
                  <div className="absolute inset-0 bg-[radial-gradient(#16a34a_1px,transparent_1px)] [background-size:16px_16px] opacity-15" />

                  {/* Main large emoji grid illustration */}
                  <div className="relative z-10 py-6">
                    <div className="grid grid-cols-2 gap-4 max-w-[240px] mx-auto">
                      <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl bg-white/90 shadow-md border border-farm-100 flex flex-col items-center justify-center transform hover:scale-105 transition-transform duration-300">
                        <span className="text-5xl sm:text-6xl drop-shadow-sm select-none" role="img" aria-label="Paddy Wheat">🌾</span>
                        <span className="text-[11px] font-bold text-farm-800 mt-1">Paddy & Grain</span>
                      </div>
                      <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl bg-white/90 shadow-md border border-farm-100 flex flex-col items-center justify-center transform hover:scale-105 transition-transform duration-300">
                        <span className="text-5xl sm:text-6xl drop-shadow-sm select-none" role="img" aria-label="Fresh Greens">🥬</span>
                        <span className="text-[11px] font-bold text-farm-800 mt-1">Crisp Greens</span>
                      </div>
                      <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl bg-white/90 shadow-md border border-farm-100 flex flex-col items-center justify-center transform hover:scale-105 transition-transform duration-300">
                        <span className="text-5xl sm:text-6xl drop-shadow-sm select-none" role="img" aria-label="Ripe Tomato">🍅</span>
                        <span className="text-[11px] font-bold text-farm-800 mt-1">Vine Tomatoes</span>
                      </div>
                      <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl bg-white/90 shadow-md border border-farm-100 flex flex-col items-center justify-center transform hover:scale-105 transition-transform duration-300">
                        <span className="text-5xl sm:text-6xl drop-shadow-sm select-none" role="img" aria-label="Golden Corn">🌽</span>
                        <span className="text-[11px] font-bold text-farm-800 mt-1">Golden Sweetcorn</span>
                      </div>
                    </div>
                  </div>

                  {/* Floating badge bottom */}
                  <div className="relative z-10 mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/95 border border-slate-200/80 shadow-sm text-xs font-semibold text-slate-800">
                    <span className="text-base">📍</span>
                    <span>Direct from Palakollu & Bhimavaram Mandals</span>
                  </div>

                  {/* Floating floating stat tag top right */}
                  <div className="absolute -top-2 -right-2 bg-farm-600 text-white text-[11px] font-bold px-3 py-1 rounded-full shadow-md transform rotate-6">
                    100% Verified Harvest
                  </div>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 2. IMPACT STATS BAR */}
      {/* ========================================================================= */}
      <section className="bg-farm-900 text-white py-10 sm:py-12 border-y border-farm-800 animate-fade-in">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 md:gap-4 text-center">
            {stats.map((stat, idx) => (
              <div
                key={stat.label}
                className={`flex flex-col items-center px-4 ${
                  idx !== stats.length - 1 ? 'md:border-r md:border-farm-800/80' : ''
                }`}
              >
                <span className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-farm-300 tracking-tight">
                  {stat.value}
                </span>
                <span className="text-base sm:text-lg font-bold text-white mt-1">
                  {stat.label}
                </span>
                <span className="text-xs text-farm-200/80 mt-0.5">
                  {stat.sub}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 3. HOW IT WORKS (3-step cards) */}
      {/* ========================================================================= */}
      <section className="py-20 bg-slate-50 border-b border-slate-200/70 animate-fade-in">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <span className="inline-block px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-farm-700 bg-farm-100 rounded-full mb-3">
              Simple 3-Step Process
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
              How FarmDirect Works
            </h2>
            <p className="mt-3 text-base sm:text-lg text-slate-600">
              Connecting rural harvest fields to dining tables and commercial kitchens seamlessly.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {steps.map((item) => (
              <div
                key={item.title}
                className="relative bg-white rounded-2xl p-8 border border-slate-200/80 shadow-sm hover:shadow-xl hover:border-farm-300 transition-all duration-300 flex flex-col justify-between group"
              >
                {/* Step pill */}
                <div className="flex items-center justify-between mb-6">
                  <span className="text-4xl sm:text-5xl select-none group-hover:scale-110 transition-transform duration-200">
                    {item.icon}
                  </span>
                  <span className="text-xs font-extrabold text-farm-700 bg-farm-50 border border-farm-200/70 px-3 py-1 rounded-full">
                    {item.badge}
                  </span>
                </div>

                <div className="flex-1">
                  <h3 className="text-xl font-bold text-slate-900 group-hover:text-farm-700 transition-colors">
                    {item.title}
                  </h3>
                  <p className="mt-3 text-sm text-slate-600 leading-relaxed">
                    {item.desc}
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-farm-600">
                  <span>Farm-to-Door Process</span>
                  <span>{item.step} →</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 4. KEY FEATURES (4 cards grid) */}
      {/* ========================================================================= */}
      <section className="py-20 bg-white border-b border-slate-100 animate-fade-in">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <span className="inline-block px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-emerald-700 bg-emerald-100 rounded-full mb-3">
              Marketplace Advantages
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
              Designed for Agricultural Excellence
            </h2>
            <p className="mt-3 text-base sm:text-lg text-slate-600">
              Built specifically to solve supply chain delays, high logistics expenses, and unfair market rates.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature) => (
              <div
                key={feature.title}
                className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm hover:shadow-lg transition-all duration-300 hover:-translate-y-1 flex flex-col justify-between"
              >
                <div>
                  <div className="w-14 h-14 rounded-xl flex items-center justify-center text-3xl mb-5 shadow-xs border bg-slate-50 border-slate-200">
                    <span role="img" aria-label={feature.title}>{feature.icon}</span>
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 mb-2">
                    {feature.title}
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    {feature.desc}
                  </p>
                </div>
                <div className="mt-6 pt-3 border-t border-slate-100 text-xs font-bold text-farm-600 flex items-center gap-1">
                  <span>Learn more</span>
                  <span>→</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 5. FOR DIFFERENT ROLES SECTION */}
      {/* ========================================================================= */}
      <section className="py-20 bg-gradient-to-b from-slate-50 to-farm-50/40 animate-fade-in">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <span className="inline-block px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-farm-700 bg-farm-100 rounded-full mb-3">
              One Platform, Every Stakeholder
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
              Built for Everyone in the Agri Ecosystem
            </h2>
            <p className="mt-3 text-base sm:text-lg text-slate-600">
              Choose your profile to explore tailored tools, automated logistics, and transparent pricing.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {roles.map((item) => (
              <div
                key={item.role}
                className={`bg-white rounded-3xl p-8 border-2 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col justify-between ${item.accent}`}
              >
                <div>
                  {/* Header with emoji and title */}
                  <div className="flex items-center gap-3 mb-4">
                    <span className="text-3xl p-2 rounded-2xl bg-slate-50 border border-slate-100 shadow-xs">
                      {item.emoji}
                    </span>
                    <div>
                      <h3 className="text-2xl font-extrabold text-slate-900">
                        {item.role}
                      </h3>
                      <span className={`inline-block text-[11px] font-bold px-2 py-0.5 rounded-md mt-1 ${item.badgeColor}`}>
                        Tailored Experience
                      </span>
                    </div>
                  </div>

                  <p className="text-sm font-medium text-slate-600 mb-6 pb-4 border-b border-slate-100">
                    {item.tagline}
                  </p>

                  {/* Bullet Points */}
                  <ul className="space-y-3 mb-8">
                    {item.points.map((point) => (
                      <li key={point} className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700">
                        <span className="w-5 h-5 rounded-full bg-farm-100 text-farm-700 flex items-center justify-center shrink-0 mt-0.5 text-xs font-bold">
                          ✓
                        </span>
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Role CTA button */}
                <div className="pt-2">
                  <Link
                    to={item.linkTo}
                    className="w-full inline-flex items-center justify-center px-6 py-3 text-sm font-bold text-slate-800 hover:text-white bg-slate-100 hover:bg-farm-600 active:bg-farm-700 rounded-xl transition-all duration-200 shadow-xs hover:shadow-md group"
                  >
                    <span>{item.ctaText}</span>
                    <span className="ml-2 group-hover:translate-x-1 transition-transform">→</span>
                  </Link>
                </div>
              </div>
            ))}
          </div>

          {/* Quick Demo Access Bar */}
          <div className="mt-14 p-6 rounded-2xl bg-white border border-farm-200 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3 text-center sm:text-left">
              <span className="text-3xl">🌿</span>
              <div>
                <h4 className="text-sm font-bold text-slate-900">
                  Ready to test the prototype?
                </h4>
                <p className="text-xs text-slate-500">
                  Preloaded accounts ready for Farmers, Consumers, Bulk Buyers, Facilitators & Admins.
                </p>
              </div>
            </div>
            <Link
              to="/auth/login"
              className="inline-flex items-center gap-2 px-5 py-2.5 text-xs sm:text-sm font-bold text-farm-700 hover:text-farm-800 bg-farm-50 hover:bg-farm-100 border border-farm-300 rounded-xl transition-colors"
            >
              <span>View Demo Credentials</span>
              <span>→</span>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
