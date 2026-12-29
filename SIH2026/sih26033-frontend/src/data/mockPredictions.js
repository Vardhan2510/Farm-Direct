/**
 * FarmDirect Marketplace - Mock Predictions Data
 * AI-driven Price Forecasting & Demand Intelligence for West Godavari Agri Clusters
 * Currency: INR (₹)
 */

export const pricePredictions = {
  Tomato: {
    currentPrice: 28,
    predictedPrice: 34,
    weeklyTrend: [24, 25, 26, 26, 27, 28, 34],
    marketAvg: 30,
    nearbyDemandLevel: 'High',
    supplyLevel: 'Moderate Shortage',
    recommendation: 'Hold stock for 3 days; prices expected to rise by 21% due to heavy monsoon rains in Madanapalle producing belts reducing arrivals.',
    confidence: 92,
    factors: [
      'Heavy rainfall in Rayalaseema mandi feeder routes',
      'Local hostel and restaurant demand up by 18% for Ganesh Chaturthi week',
      'Lower wholesale arrivals in Eluru APMC yard'
    ]
  },
  Rice: {
    currentPrice: 56,
    predictedPrice: 58,
    weeklyTrend: [55, 55, 56, 56, 56, 56, 58],
    marketAvg: 55,
    nearbyDemandLevel: 'Medium',
    supplyLevel: 'Adequate',
    recommendation: 'Stable market conditions. Stagger release of aged Sona Masoori paddy across 2-week intervals to maximize mill margins.',
    confidence: 88,
    factors: [
      'Steady buffer stocks in Food Corporation godowns',
      'Consistent institutional bulk buying from engineering campus messes',
      'Export parity pricing remains favorable'
    ]
  },
  Mango: {
    currentPrice: 110,
    predictedPrice: 125,
    weeklyTrend: [95, 100, 105, 108, 110, 115, 125],
    marketAvg: 115,
    nearbyDemandLevel: 'High',
    supplyLevel: 'Low',
    recommendation: 'Late-season premium pricing. Premium Banginapalli lots will command a 14% hike from hospitality buyers in Vijayawada & Bhimavaram.',
    confidence: 85,
    factors: [
      'End of main harvest cycle creating supply deficit',
      'High demand from luxury hotels and event caterers',
      'Controlled atmosphere cold room capacity nearing depletion'
    ]
  },
  'Green Chili': {
    currentPrice: 75,
    predictedPrice: 68,
    weeklyTrend: [82, 80, 78, 77, 76, 75, 68],
    marketAvg: 72,
    nearbyDemandLevel: 'Medium',
    supplyLevel: 'Surplus',
    recommendation: 'Sell immediately. Fresh flush harvests arriving from Guntur and Palakollu canal beds will depress prices by ₹7/kg next week.',
    confidence: 89,
    factors: [
      'New crop flush hitting regional Godavari mandis simultaneously',
      'Local processing units operating at full inventory',
      'Good sunny weather accelerating ripening across Krishna-Godavari belt'
    ]
  },
  Onion: {
    currentPrice: 32,
    predictedPrice: 38,
    weeklyTrend: [28, 29, 30, 31, 31, 32, 38],
    marketAvg: 34,
    nearbyDemandLevel: 'High',
    supplyLevel: 'Shortage',
    recommendation: 'Store dry lots in ventilated sheds. Inter-state trucks from Lasalgaon facing transit delays; local prices will surge.',
    confidence: 94,
    factors: [
      'Maharashtra highway transport disruption due to waterlogging',
      'Depleted buffer stocks in Kurnool trading hubs',
      'Festive catering volume surge anticipated over the weekend'
    ]
  },
  Brinjal: {
    currentPrice: 24,
    predictedPrice: 22,
    weeklyTrend: [28, 27, 26, 25, 25, 24, 22],
    marketAvg: 25,
    nearbyDemandLevel: 'Low',
    supplyLevel: 'Surplus',
    recommendation: 'Clear harvests within 48 hours to avoid local glut; offer bundled deals to canteen caterers.',
    confidence: 86,
    factors: [
      'Peak picking period in Tanuku and Attili villages',
      'High perishable moisture content limiting storage longevity',
      'Consumer preference tilting toward leafy greens this week'
    ]
  },
  Banana: {
    currentPrice: 42,
    predictedPrice: 45,
    weeklyTrend: [40, 40, 41, 41, 42, 43, 45],
    marketAvg: 41,
    nearbyDemandLevel: 'High',
    supplyLevel: 'Adequate',
    recommendation: 'Maintain regular cutting schedule. Temple rituals and Navratri preparations starting next week will create sustained demand.',
    confidence: 90,
    factors: [
      'Upcoming temple festival calendar in West Godavari & Konaseema',
      'Consistent hostel mess subscription intake',
      'Healthy plantation yields in Tadepalligudem'
    ]
  },
  Coconut: {
    currentPrice: 35,
    predictedPrice: 36,
    weeklyTrend: [34, 34, 35, 35, 35, 35, 36],
    marketAvg: 35,
    nearbyDemandLevel: 'Medium',
    supplyLevel: 'Balanced',
    recommendation: 'Steady and resilient pricing. Ideal for forward contracting with city retail chains and coastal hospitals.',
    confidence: 95,
    factors: [
      'All-weather steady demand from beverage vendors & coconut water carts',
      'Amalapuram coconut groves yielding steady quality',
      'Stable fuel and transport freight rates'
    ]
  },
  Drumstick: {
    currentPrice: 48,
    predictedPrice: 55,
    weeklyTrend: [42, 44, 45, 46, 47, 48, 55],
    marketAvg: 50,
    nearbyDemandLevel: 'High',
    supplyLevel: 'Shortage',
    recommendation: 'Target hotel and catering procurement agents; tender pods will fetch top-tier premium pricing.',
    confidence: 87,
    factors: [
      'Intermittent winds in coastal Narsapur reduced pod setting',
      'High demand from wedding caterers for traditional Andhra feast sambar',
      'Limited arrivals in Tadepalligudem wholesale yard'
    ]
  },
  Papaya: {
    currentPrice: 28,
    predictedPrice: 26,
    weeklyTrend: [30, 29, 29, 28, 28, 28, 26],
    marketAvg: 28,
    nearbyDemandLevel: 'Medium',
    supplyLevel: 'Adequate',
    recommendation: 'Harvest at 25% color break for immediate dispatch to juice parlors and supermarket racks.',
    confidence: 83,
    factors: [
      'Consistent fruit arrivals from Tadepalligudem orchards',
      'Competition from seasonal guavas and sweet limes',
      'Moderate retail turnover'
    ]
  }
};

export const demandPredictions = {
  Tomato: {
    currentDemand: 1850,
    predictedNextWeek: 2300,
    trend: 'Rising',
    weeklyData: [
      { week: 'Wk 32', demand: 1600 },
      { week: 'Wk 33', demand: 1720 },
      { week: 'Wk 34', demand: 1790 },
      { week: 'Wk 35', demand: 1850 },
      { week: 'Wk 36 (Pred)', demand: 2150 },
      { week: 'Wk 37 (Pred)', demand: 2300 }
    ],
    seasonalNote: 'September marks the start of the Andhra festive calendar; institutional mess and restaurant procurement increases by 25-30%.'
  },
  Rice: {
    currentDemand: 8200,
    predictedNextWeek: 8500,
    trend: 'Stable',
    weeklyData: [
      { week: 'Wk 32', demand: 8100 },
      { week: 'Wk 33', demand: 8150 },
      { week: 'Wk 34', demand: 8200 },
      { week: 'Wk 35', demand: 8200 },
      { week: 'Wk 36 (Pred)', demand: 8400 },
      { week: 'Wk 37 (Pred)', demand: 8500 }
    ],
    seasonalNote: 'Year-round high baseline staple demand across college hostels and residential communities in Bhimavaram.'
  },
  Mango: {
    currentDemand: 950,
    predictedNextWeek: 720,
    trend: 'Falling',
    weeklyData: [
      { week: 'Wk 32', demand: 1400 },
      { week: 'Wk 33', demand: 1250 },
      { week: 'Wk 34', demand: 1100 },
      { week: 'Wk 35', demand: 950 },
      { week: 'Wk 36 (Pred)', demand: 810 },
      { week: 'Wk 37 (Pred)', demand: 720 }
    ],
    seasonalNote: 'End-of-season tapering as coastal orchards wrap up late flushes. Buyer interest shifting to winter crops.'
  },
  'Green Chili': {
    currentDemand: 1100,
    predictedNextWeek: 1350,
    trend: 'Rising',
    weeklyData: [
      { week: 'Wk 32', demand: 950 },
      { week: 'Wk 33', demand: 1020 },
      { week: 'Wk 34', demand: 1080 },
      { week: 'Wk 35', demand: 1100 },
      { week: 'Wk 36 (Pred)', demand: 1220 },
      { week: 'Wk 37 (Pred)', demand: 1350 }
    ],
    seasonalNote: 'Pickling season and festive banquet bookings ramping up chili consumption across Guntur-Godavari culinary belts.'
  },
  Onion: {
    currentDemand: 3400,
    predictedNextWeek: 4100,
    trend: 'Rising',
    weeklyData: [
      { week: 'Wk 32', demand: 3100 },
      { week: 'Wk 33', demand: 3250 },
      { week: 'Wk 34', demand: 3350 },
      { week: 'Wk 35', demand: 3400 },
      { week: 'Wk 36 (Pred)', demand: 3800 },
      { week: 'Wk 37 (Pred)', demand: 4100 }
    ],
    seasonalNote: 'Festive dining, street food outlets, and bulk buyers panic-buying inventory on news of inter-state transit constraints.'
  },
  Brinjal: {
    currentDemand: 880,
    predictedNextWeek: 850,
    trend: 'Stable',
    weeklyData: [
      { week: 'Wk 32', demand: 900 },
      { week: 'Wk 33', demand: 890 },
      { week: 'Wk 34', demand: 885 },
      { week: 'Wk 35', demand: 880 },
      { week: 'Wk 36 (Pred)', demand: 860 },
      { week: 'Wk 37 (Pred)', demand: 850 }
    ],
    seasonalNote: 'Steady, predictable demand driven by daily community tiffin centers and local household meals.'
  },
  Banana: {
    currentDemand: 2200,
    predictedNextWeek: 2650,
    trend: 'Rising',
    weeklyData: [
      { week: 'Wk 32', demand: 1950 },
      { week: 'Wk 33', demand: 2050 },
      { week: 'Wk 34', demand: 2120 },
      { week: 'Wk 35', demand: 2200 },
      { week: 'Wk 36 (Pred)', demand: 2450 },
      { week: 'Wk 37 (Pred)', demand: 2650 }
    ],
    seasonalNote: 'Puja season surge: temples and festive households consume 20-30% more Yelakki bunches throughout September.'
  },
  Coconut: {
    currentDemand: 2800,
    predictedNextWeek: 2900,
    trend: 'Stable',
    weeklyData: [
      { week: 'Wk 32', demand: 2750 },
      { week: 'Wk 33', demand: 2780 },
      { week: 'Wk 34', demand: 2800 },
      { week: 'Wk 35', demand: 2800 },
      { week: 'Wk 36 (Pred)', demand: 2860 },
      { week: 'Wk 37 (Pred)', demand: 2900 }
    ],
    seasonalNote: 'High coastal baseline consumption, complemented by hospital outpatient nutritional demand.'
  },
  Drumstick: {
    currentDemand: 740,
    predictedNextWeek: 920,
    trend: 'Rising',
    weeklyData: [
      { week: 'Wk 32', demand: 620 },
      { week: 'Wk 33', demand: 670 },
      { week: 'Wk 34', demand: 710 },
      { week: 'Wk 35', demand: 740 },
      { week: 'Wk 36 (Pred)', demand: 830 },
      { week: 'Wk 37 (Pred)', demand: 920 }
    ],
    seasonalNote: 'Strong demand from Andhra restaurants and catering services entering peak wedding muhurtham season.'
  },
  Papaya: {
    currentDemand: 1200,
    predictedNextWeek: 1150,
    trend: 'Stable',
    weeklyData: [
      { week: 'Wk 32', demand: 1220 },
      { week: 'Wk 33', demand: 1210 },
      { week: 'Wk 34', demand: 1190 },
      { week: 'Wk 35', demand: 1200 },
      { week: 'Wk 36 (Pred)', demand: 1170 },
      { week: 'Wk 37 (Pred)', demand: 1150 }
    ],
    seasonalNote: 'Steady gym, fruit salad, and juice stall intake without sharp seasonal fluctuations.'
  }
};

export default { pricePredictions, demandPredictions };
