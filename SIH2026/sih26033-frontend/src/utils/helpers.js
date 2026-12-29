/**
 * FarmDirect Marketplace - Utility Functions
 * Location: Bhimavaram, West Godavari District, Andhra Pradesh
 * Currency: INR (₹)
 */

/**
 * Formats a numeric amount to Indian Rupee (INR) currency string with ₹ symbol.
 * e.g., 1250 -> '₹1,250', 28 -> '₹28', 1250.5 -> '₹1,250.50'
 * @param {number|string} amount
 * @returns {string}
 */
export const formatCurrency = (amount) => {
  if (amount === undefined || amount === null || isNaN(Number(amount))) return '₹0';
  const num = Number(amount);
  return '₹' + num.toLocaleString('en-IN', {
    maximumFractionDigits: 2,
    minimumFractionDigits: num % 1 === 0 ? 0 : 2,
  });
};

/**
 * Formats ISO date or standard date string to readable Indian date format.
 * e.g., '2026-09-15' -> '15 Sep 2026'
 * @param {string|Date} dateString
 * @returns {string}
 */
export const formatDate = (dateString) => {
  if (!dateString) return '';
  const safeString = typeof dateString === 'string' && dateString.includes(' ') && !dateString.includes('T')
    ? dateString.replace(' ', 'T')
    : dateString;
  const date = new Date(safeString);
  if (isNaN(date.getTime())) return String(dateString);
  const day = date.getDate();
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const month = months[date.getMonth()];
  const year = date.getFullYear();
  return `${day} ${month} ${year}`;
};

/**
 * Formats ISO date or standard datetime string to readable Indian datetime format.
 * e.g., '2026-09-15 08:30' -> '15 Sep 2026, 08:30 am'
 * @param {string|Date} dateStr
 * @returns {string}
 */
export const formatDateTime = (dateStr) => {
  if (!dateStr) return 'Recently';
  try {
    const formatted = typeof dateStr === 'string' && dateStr.includes(' ') && !dateStr.includes('T')
      ? dateStr.replace(' ', 'T')
      : dateStr;
    const d = new Date(formatted);
    if (isNaN(d.getTime())) return String(dateStr);
    return d.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch (e) {
    return String(dateStr);
  }
};

/**
 * Formats distance in kilometers. For < 1 km, returns meters.
 * e.g., 0.8 -> '800 m', 2.5 -> '2.5 km'
 * @param {number|string} km
 * @returns {string}
 */
export const formatDistance = (km) => {
  if (km === undefined || km === null || isNaN(Number(km))) return '0 m';
  const val = Number(km);
  if (val < 1) {
    return `${Math.round(val * 1000)} m`;
  }
  return `${parseFloat(val.toFixed(1))} km`;
};

/**
 * Formats weight in kilograms. For < 1 kg, returns grams.
 * e.g., 0.5 -> '500 g', 50 -> '50 kg'
 * @param {number|string} kg
 * @returns {string}
 */
export const formatWeight = (kg) => {
  if (kg === undefined || kg === null || isNaN(Number(kg))) return '0 g';
  const val = Number(kg);
  if (val < 1) {
    return `${Math.round(val * 1000)} g`;
  }
  return `${parseFloat(val.toFixed(1))} kg`;
};

/**
 * Masks a phone number for privacy, showing first 2 and last 2 digits.
 * e.g., '+91 98480 12345' or '9848012345' -> '98XXXXXX45'
 * @param {string|number} phone
 * @returns {string}
 */
export const formatPhone = (phone) => {
  if (!phone) return '';
  const digits = String(phone).replace(/\D/g, '');
  if (digits.length >= 10) {
    const last10 = digits.slice(-10);
    return `${last10.slice(0, 2)}XXXXXX${last10.slice(-2)}`;
  }
  if (digits.length >= 4) {
    return `${digits.slice(0, 2)}${'X'.repeat(digits.length - 4)}${digits.slice(-2)}`;
  }
  return String(phone);
};

/**
 * Returns human-readable relative time string.
 * e.g., '2 hours ago', '3 days ago', 'Just now'
 * @param {string|Date} dateString
 * @returns {string}
 */
export const getTimeAgo = (dateString) => {
  if (!dateString) return '';
  const safeString = typeof dateString === 'string' && dateString.includes(' ') && !dateString.includes('T')
    ? dateString.replace(' ', 'T')
    : dateString;
  const date = new Date(safeString);
  if (isNaN(date.getTime())) return '';
  const now = new Date();
  const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);

  if (diffInSeconds < 0 || diffInSeconds < 60) return 'Just now';

  const minutes = Math.floor(diffInSeconds / 60);
  if (minutes < 60) {
    return `${minutes} ${minutes === 1 ? 'minute' : 'minutes'} ago`;
  }

  const hours = Math.floor(minutes / 60);
  if (hours < 24) {
    return `${hours} ${hours === 1 ? 'hour' : 'hours'} ago`;
  }

  const days = Math.floor(hours / 24);
  if (days < 30) {
    return `${days} ${days === 1 ? 'day' : 'days'} ago`;
  }

  const months = Math.floor(days / 30);
  if (months < 12) {
    return `${months} ${months === 1 ? 'month' : 'months'} ago`;
  }

  const years = Math.floor(months / 12);
  return `${years} ${years === 1 ? 'year' : 'years'} ago`;
};

/**
 * Calculates delivery cost in INR based on distance and weight.
 * Formula: Base ₹20 + ₹5/km + ₹2/kg
 * @param {number} distanceKm
 * @param {number} weightKg
 * @returns {number} Cost in ₹
 */
export const calculateDeliveryCost = (distanceKm = 0, weightKg = 0) => {
  const base = 20;
  const distanceRate = 5;
  const weightRate = 2;
  const distance = Math.max(0, Number(distanceKm) || 0);
  const weight = Math.max(0, Number(weightKg) || 0);
  return Math.round(base + (distance * distanceRate) + (weight * weightRate));
};

/**
 * Calculates discounted delivery cost for grouped / pooled orders (30-40% savings).
 * @param {Array|number} orders - Array of orders or total standard delivery cost
 * @returns {number} Discounted cost in ₹
 */
export const calculateGroupedDeliveryCost = (orders) => {
  if (!orders) return 0;
  // 35% discount for consolidated cluster route
  const discountMultiplier = 0.65;

  if (typeof orders === 'number') {
    return Math.round(orders * discountMultiplier);
  }

  if (Array.isArray(orders)) {
    if (orders.length === 0) return 0;
    if (orders.length === 1) {
      const o = orders[0];
      const dist = o.distanceKm ?? o.distance ?? 5;
      const weight = o.weightKg ?? o.quantity ?? o.qtyKg ?? 10;
      return calculateDeliveryCost(dist, weight);
    }
    const totalIndividualCost = orders.reduce((sum, order) => {
      const dist = order.distanceKm ?? order.distance ?? 5;
      const weight = order.weightKg ?? order.quantity ?? order.qtyKg ?? 10;
      return sum + calculateDeliveryCost(dist, weight);
    }, 0);
    return Math.round(totalIndividualCost * discountMultiplier);
  }

  return 0;
};

/**
 * Calculates match percentage between farmer supply and buyer demand.
 * Weighted breakdown: Product (40%), Quantity (25%), Price (20%), Distance (15%).
 * @param {Object} farmer - Farmer record or produce entry
 * @param {Object} demand - Buyer demand specification
 * @returns {number} Percentage from 10 to 100
 */
export const getMatchPercentage = (farmer, demand) => {
  if (!farmer || !demand) return 0;

  let score = 0;
  const weights = { product: 40, quantity: 25, price: 20, distance: 15 };

  // 1. Product Match (40%)
  const demandProduct = (
    demand.product ||
    demand.productName ||
    demand.cropName ||
    demand.name ||
    ''
  ).toLowerCase().trim();

  let matchedProduce = null;
  if (Array.isArray(farmer.produce)) {
    matchedProduce = farmer.produce.find((p) => {
      const pName = (p.name || '').toLowerCase();
      return pName.includes(demandProduct) || demandProduct.includes(pName) ||
             (demand.productId && p.productId === demand.productId);
    });
  } else if (farmer.name && demandProduct) {
    if (farmer.name.toLowerCase().includes(demandProduct) || demandProduct.includes(farmer.name.toLowerCase())) {
      matchedProduce = farmer;
    }
  }

  if (matchedProduce || !demandProduct) {
    score += weights.product;
  } else if (farmer.farmingType || farmer.category) {
    score += weights.product * 0.4;
  }

  // 2. Quantity Match (25%)
  const demandQty = Number(demand.qtyKg || demand.requiredQuantity || demand.quantity || demand.targetQuantity || 100);
  const farmerQty = Number(
    matchedProduce?.qtyKg ||
    matchedProduce?.availableKg ||
    matchedProduce?.quantity ||
    farmer.totalQuantity ||
    farmer.availableKg ||
    farmer.qtyKg ||
    0
  );

  if (farmerQty >= demandQty && demandQty > 0) {
    score += weights.quantity;
  } else if (demandQty > 0 && farmerQty > 0) {
    score += weights.quantity * Math.min(1, farmerQty / demandQty);
  }

  // 3. Price Match (20%)
  const targetPrice = Number(
    demand.maxPricePerKg ||
    demand.targetPrice ||
    demand.maxPrice ||
    demand.pricePerKg ||
    demand.price ||
    50
  );
  const farmerPrice = Number(
    matchedProduce?.pricePerKg ||
    matchedProduce?.price ||
    farmer.pricePerKg ||
    farmer.price ||
    50
  );

  if (farmerPrice <= targetPrice) {
    score += weights.price;
  } else if (targetPrice > 0) {
    const excessRatio = (farmerPrice - targetPrice) / targetPrice;
    if (excessRatio < 0.35) {
      score += weights.price * Math.max(0, 1 - (excessRatio / 0.35));
    }
  }

  // 4. Distance Match (15%)
  // Demonstration location Bhimavaram cluster
  const distance = Number(farmer.distanceKm ?? farmer.distance ?? (farmer.village === 'Bhimavaram' ? 3 : 12));
  if (distance <= 5) {
    score += weights.distance;
  } else if (distance <= 25) {
    score += weights.distance * (1 - ((distance - 5) / 20) * 0.6);
  } else {
    score += weights.distance * 0.2;
  }

  return Math.min(100, Math.max(10, Math.round(score)));
};

/**
 * Truncates text with ellipsis if exceeding maxLength.
 * @param {string} text
 * @param {number} [maxLength=50]
 * @returns {string}
 */
export const truncateText = (text, maxLength = 50) => {
  if (!text) return '';
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength).trim() + '...';
};

/**
 * Generates an order ID formatted as 'ORD' + 6 random digits.
 * e.g., 'ORD824915'
 * @returns {string}
 */
export const generateOrderId = () => {
  const randomDigits = Math.floor(100000 + Math.random() * 900000);
  return `ORD${randomDigits}`;
};

/**
 * Returns Tailwind CSS color classes for order / status badges.
 * @param {string} status
 * @returns {string} Tailwind badge classes
 */
export const getStatusColor = (status) => {
  const normalized = (status || '').toLowerCase().replace(/[\s-_]/g, '');
  switch (normalized) {
    case 'delivered':
    case 'completed':
    case 'fulfilled':
    case 'active':
    case 'verified':
    case 'paid':
      return 'bg-emerald-100 text-emerald-800 border-emerald-200';
    case 'pending':
    case 'awaiting':
    case 'placed':
      return 'bg-amber-100 text-amber-800 border-amber-200';
    case 'confirmed':
    case 'accepted':
    case 'assigned':
    case 'matched':
    case 'farmersmatched':
      return 'bg-blue-100 text-blue-800 border-blue-200';
    case 'intransit':
    case 'shipping':
    case 'shipped':
    case 'outfordelivery':
    case 'routeoptimized':
      return 'bg-indigo-100 text-indigo-800 border-indigo-200';
    case 'processing':
    case 'harvesting':
    case 'packed':
    case 'ready':
      return 'bg-cyan-100 text-cyan-800 border-cyan-200';
    case 'cancelled':
    case 'rejected':
    case 'failed':
      return 'bg-red-100 text-red-800 border-red-200';
    default:
      return 'bg-slate-100 text-slate-800 border-slate-200';
  }
};

/**
 * Joins class names filtering out falsy values (like classnames package).
 * @param {...(string|boolean|undefined|null)} classes
 * @returns {string}
 */
export const classNames = (...classes) => {
  return classes.filter(Boolean).join(' ');
};

export default {
  formatCurrency,
  formatDate,
  formatDistance,
  formatWeight,
  formatPhone,
  getTimeAgo,
  calculateDeliveryCost,
  calculateGroupedDeliveryCost,
  getMatchPercentage,
  truncateText,
  generateOrderId,
  getStatusColor,
  classNames,
};
