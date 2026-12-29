const { Farmer, Product, User } = require('../models');

// Coordinates lookup for regional hubs/mandis
const KNOWN_COORDINATES = {
  'bhimavaram': { latitude: 16.5449, longitude: 81.5212 },
  'undi': { latitude: 16.5833, longitude: 81.4667 },
  'palakollu': { latitude: 16.5200, longitude: 81.7300 },
  'tanuku': { latitude: 16.7565, longitude: 81.6834 },
  'tadepalligudem': { latitude: 16.8123, longitude: 81.5273 },
  'eluru': { latitude: 16.7107, longitude: 81.0952 },
  'narsapuram': { latitude: 16.4333, longitude: 81.7000 },
  'hyderabad': { latitude: 17.3850, longitude: 78.4867 },
  'vijayawada': { latitude: 16.5062, longitude: 80.6480 },
  'rajahmundry': { latitude: 17.0005, longitude: 81.8040 }
};

function getCoords(locStr) {
  if (!locStr) return { latitude: 16.5449, longitude: 81.5212 };
  const lower = locStr.toLowerCase();
  for (const [key, coords] of Object.entries(KNOWN_COORDINATES)) {
    if (lower.includes(key)) return coords;
  }
  return { latitude: 16.5449, longitude: 81.5212 };
}

function calculateDistanceKm(coordA, coordB) {
  const R = 6371; // Earth's radius in km
  const dLat = (coordB.latitude - coordA.latitude) * Math.PI / 180;
  const dLon = (coordB.longitude - coordA.longitude) * Math.PI / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(coordA.latitude * Math.PI / 180) * Math.cos(coordB.latitude * Math.PI / 180) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c * 10) / 10;
}

class MatchingService {
  async findMatches({ crop, quantity = 50, maxPrice, location, minMatchScore = 30 }) {
    const targetCrop = (crop || '').toLowerCase().trim();
    const buyerLocation = location || 'Bhimavaram';
    const buyerCoords = getCoords(buyerLocation);
    const targetQty = Number(quantity) || 50;
    const targetMaxPrice = Number(maxPrice) || null;

    // Fetch all verified farmers and their active product inventory
    const farmers = await Farmer.findAll({
      include: [
        { model: Product, as: 'products' },
        { model: User, as: 'user', attributes: ['id', 'name', 'phone', 'email'] }
      ]
    });

    const matches = [];

    for (const farmer of farmers) {
      const farmerCrops = (farmer.crops || '').toLowerCase();
      const farmerLocation = farmer.location || 'Regional';
      const farmerCoords = getCoords(farmerLocation);
      const distanceKm = calculateDistanceKm(buyerCoords, farmerCoords);

      // Check for product match
      const matchedProducts = (farmer.products || []).filter(p => {
        const pName = (p.name || '').toLowerCase();
        const pCat = (p.category || '').toLowerCase();
        return pName.includes(targetCrop) || targetCrop.includes(pName) || pCat.includes(targetCrop);
      });

      const isCropMatch = matchedProducts.length > 0 || farmerCrops.includes(targetCrop);

      // If strict crop match requested and crop doesn't match, score is 0
      if (!isCropMatch && targetCrop) {
        continue;
      }

      const bestProduct = matchedProducts[0] || null;
      const productPrice = bestProduct ? bestProduct.price : null;
      const availableStock = bestProduct ? bestProduct.stockQuantity : 100;

      // Calculate component scores
      // 1. Proximity score: max 100 at 0km, decays over 50km
      const distanceScore = Math.max(0, Math.min(100, Math.round(100 - (distanceKm * 1.5))));

      // 2. Price score
      let priceScore = 80;
      if (productPrice && targetMaxPrice) {
        if (productPrice <= targetMaxPrice) {
          priceScore = Math.min(100, 80 + ((targetMaxPrice - productPrice) / targetMaxPrice) * 20);
        } else {
          priceScore = Math.max(20, 80 - ((productPrice - targetMaxPrice) / targetMaxPrice) * 50);
        }
      }

      // 3. Capacity score
      const capacityScore = availableStock >= targetQty ? 100 : Math.round((availableStock / targetQty) * 100);

      // 4. Rating score (5.0 = 100)
      const rating = farmer.rating || 5.0;
      const ratingScore = Math.round((rating / 5.0) * 100);

      // Weighted overall match
      const overallMatch = Math.round(
        (0.35 * (isCropMatch ? 100 : 0)) +
        (0.25 * distanceScore) +
        (0.20 * priceScore) +
        (0.10 * capacityScore) +
        (0.10 * ratingScore)
      );

      if (overallMatch >= minMatchScore) {
        matches.push({
          farmerId: farmer.id,
          farmerName: farmer.name,
          phone: farmer.phone || farmer.user?.phone || '',
          location: farmerLocation,
          distanceKm,
          rating,
          crops: farmer.crops,
          matchedProduct: bestProduct ? {
            id: bestProduct.id,
            name: bestProduct.name,
            price: bestProduct.price,
            stockQuantity: bestProduct.stockQuantity,
            unit: bestProduct.unit
          } : null,
          metrics: {
            overallMatch,
            distanceScore,
            priceScore,
            capacityScore,
            ratingScore,
            isCropMatch
          }
        });
      }
    }

    // Sort by overall match descending
    return matches.sort((a, b) => b.metrics.overallMatch - a.metrics.overallMatch);
  }
}

module.exports = new MatchingService();
