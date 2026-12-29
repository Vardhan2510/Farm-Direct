const http = require('http');
const https = require('https');
const env = require('../config/env');
const { Product } = require('../models');

/**
 * Known Coordinates for Bhimavaram and surrounding Godavari Delta towns/clusters
 */
const KNOWN_COORDINATES = {
  // Bhimavaram central & localities (0 to 4 km)
  'bhimavaram': { latitude: 16.5449, longitude: 81.5212, defaultKm: 2.5 },
  'j.p. road': { latitude: 16.5460, longitude: 81.5230, defaultKm: 1.8 },
  'jp road': { latitude: 16.5460, longitude: 81.5230, defaultKm: 1.8 },
  'someswara': { latitude: 16.5475, longitude: 81.5200, defaultKm: 2.1 },
  'mavullamma': { latitude: 16.5430, longitude: 81.5240, defaultKm: 1.5 },
  'chinamiram': { latitude: 16.5380, longitude: 81.5150, defaultKm: 3.2 },
  'chinna amiram': { latitude: 16.5380, longitude: 81.5150, defaultKm: 3.2 },
  'a.s.r.nagar': { latitude: 16.5490, longitude: 81.5180, defaultKm: 2.8 },
  'asr nagar': { latitude: 16.5490, longitude: 81.5180, defaultKm: 2.8 },
  'srkr': { latitude: 16.5370, longitude: 81.5280, defaultKm: 3.8 },
  'housing board': { latitude: 16.5510, longitude: 81.5270, defaultKm: 3.0 },

  // Surrounding Mandals & Towns
  'undi': { latitude: 16.5833, longitude: 81.4667, defaultKm: 7.5 },
  'palakollu': { latitude: 16.5200, longitude: 81.7300, defaultKm: 18.2 },
  'tanuku': { latitude: 16.7565, longitude: 81.6834, defaultKm: 24.5 },
  'tadepalligudem': { latitude: 16.8123, longitude: 81.5273, defaultKm: 32.0 },
  'narsapuram': { latitude: 16.4333, longitude: 81.7000, defaultKm: 22.4 },
  'narsapur': { latitude: 16.4333, longitude: 81.7000, defaultKm: 22.4 },
  'eluru': { latitude: 16.7107, longitude: 81.0952, defaultKm: 65.0 },
  'vijayawada': { latitude: 16.5062, longitude: 80.6480, defaultKm: 110.0 },
  'rajahmundry': { latitude: 17.0005, longitude: 81.8040, defaultKm: 85.0 }
};

class DeliveryService {
  /**
   * Retrieves configured factory / central dispatch hub location
   */
  getFactoryLocation() {
    return {
      name: env.FACTORY?.NAME || 'Bhimavaram Central Agri Hub & Factory',
      location: env.FACTORY?.LOCATION || 'Bhimavaram Central Depot, West Godavari',
      latitude: env.FACTORY?.LATITUDE !== undefined ? env.FACTORY.LATITUDE : 16.5449,
      longitude: env.FACTORY?.LONGITUDE !== undefined ? env.FACTORY.LONGITUDE : 81.5212
    };
  }

  /**
   * Resolves text location string to coordinate pair and default baseline distance
   */
  resolveLocationCoords(locationStr) {
    const factory = this.getFactoryLocation();
    if (!locationStr || typeof locationStr !== 'string') {
      return {
        name: 'Bhimavaram Local',
        latitude: factory.latitude,
        longitude: factory.longitude,
        defaultKm: 2.5
      };
    }

    const lower = locationStr.toLowerCase();
    for (const [key, val] of Object.entries(KNOWN_COORDINATES)) {
      if (lower.includes(key)) {
        return {
          name: key.toUpperCase(),
          latitude: val.latitude,
          longitude: val.longitude,
          defaultKm: val.defaultKm
        };
      }
    }

    // Default fallback within Bhimavaram municipal boundary
    return {
      name: locationStr,
      latitude: factory.latitude,
      longitude: factory.longitude,
      defaultKm: 3.5
    };
  }

  /**
   * Haversine great circle distance calculation in km
   */
  calculateHaversineKm(lat1, lon1, lat2, lon2) {
    const R = 6371; // Earth's radius in km
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  }

  /**
   * Fetches road route distance via Google Maps Distance Matrix API with OSRM & Haversine fallback
   */
  async calculateRouteDistance(originCoords, destCoords, fallbackKm) {
    const apiKey = env.GOOGLE_MAPS_API_KEY;

    // 1. Try Google Maps Platform Distance Matrix API if key configured
    if (apiKey && apiKey.trim().length > 0) {
      try {
        const googleDistance = await new Promise((resolve, reject) => {
          const url = `https://maps.googleapis.com/maps/api/distancematrix/json?origins=${originCoords.latitude},${originCoords.longitude}&destinations=${destCoords.latitude},${destCoords.longitude}&mode=driving&key=${encodeURIComponent(apiKey)}`;

          const req = https.get(url, { timeout: 3000 }, (res) => {
            let data = '';
            res.on('data', (chunk) => { data += chunk; });
            res.on('end', () => {
              try {
                const parsed = JSON.parse(data);
                if (parsed.status === 'OK' && parsed.rows?.[0]?.elements?.[0]?.status === 'OK') {
                  const meters = parsed.rows[0].elements[0].distance.value;
                  const km = Math.round((meters / 1000) * 10) / 10;
                  return resolve(km);
                }
                reject(new Error(`Google Distance Matrix error status: ${parsed.status}`));
              } catch (err) {
                reject(err);
              }
            });
          });

          req.on('error', reject);
          req.on('timeout', () => {
            req.destroy();
            reject(new Error('Google Maps Distance Matrix request timed out'));
          });
        });

        if (typeof googleDistance === 'number' && !isNaN(googleDistance)) {
          return Math.max(0.5, googleDistance);
        }
      } catch (gErr) {
        console.warn('Google Maps Distance Matrix unavailable, falling back to routing engine:', gErr.message);
      }
    }

    // 2. Road route distance via OSRM with local Haversine fallback
    return new Promise((resolve) => {
      const url = `http://router.project-osrm.org/route/v1/driving/${originCoords.longitude},${originCoords.latitude};${destCoords.longitude},${destCoords.latitude}?overview=false`;

      const req = http.get(url, { timeout: 2000 }, (res) => {
        let rawData = '';
        res.on('data', (chunk) => { rawData += chunk; });
        res.on('end', () => {
          try {
            const parsed = JSON.parse(rawData);
            if (parsed.code === 'Ok' && parsed.routes && parsed.routes[0]) {
              const meters = parsed.routes[0].distance;
              const km = Math.round((meters / 1000) * 10) / 10;
              return resolve(Math.max(0.5, km));
            }
          } catch (e) {
            // fallback
          }
          const airDistance = this.calculateHaversineKm(
            originCoords.latitude, originCoords.longitude,
            destCoords.latitude, destCoords.longitude
          );
          const roadDistance = Math.round((airDistance * 1.3) * 10) / 10;
          resolve(Math.max(0.5, fallbackKm || roadDistance || 2.5));
        });
      });

      req.on('error', () => {
        const airDistance = this.calculateHaversineKm(
          originCoords.latitude, originCoords.longitude,
          destCoords.latitude, destCoords.longitude
        );
        const roadDistance = Math.round((airDistance * 1.3) * 10) / 10;
        resolve(Math.max(0.5, fallbackKm || roadDistance || 2.5));
      });

      req.on('timeout', () => {
        req.destroy();
        const airDistance = this.calculateHaversineKm(
          originCoords.latitude, originCoords.longitude,
          destCoords.latitude, destCoords.longitude
        );
        const roadDistance = Math.round((airDistance * 1.3) * 10) / 10;
        resolve(Math.max(0.5, fallbackKm || roadDistance || 2.5));
      });
    });
  }

  /**
   * Calculates delivery charge strictly according to business rule:
   * - distance <= 5 km  => ₹0 (FREE)
   * - distance > 5 km   => 10 + (distance - 5) * 1.5, max ₹37
   */
  calculateDeliveryCharge(distanceKm) {
    const dist = Math.max(0, Number(distanceKm) || 0);
    if (dist <= 5.0) {
      return 0;
    }
    // Progressive charge for distance beyond 5 km
    const charge = Math.round(10 + (dist - 5.0) * 1.5);
    return Math.min(37, Math.max(0, charge));
  }

  /**
   * Calculates complete verified cart summary and delivery fee:
   * 1. Product prices verified from Database
   * 2. Coordinates validated (-90 <= lat <= 90, -180 <= lon <= 180)
   * 3. Road distance calculated from Factory location to Customer location
   * 4. Delivery charge determined based on business rules (<= 5km free, > 5km capped at ₹37)
   * 5. Final payable total = Subtotal + Delivery Charge
   */
  async calculateCartSummary({ items = [], deliveryLocation = '', latitude = null, longitude = null }) {
    let verifiedSubtotal = 0;
    const verifiedItems = [];

    if (Array.isArray(items) && items.length > 0) {
      for (const item of items) {
        const pId = item.productId || item.id;
        const qty = Number(item.qtyKg) || Number(item.quantity) || 1;
        let unitPrice = Number(item.pricePerKg) || Number(item.price) || 0;

        // Verify product price against actual Database record if available
        if (pId) {
          try {
            const dbProduct = await Product.findByPk(pId);
            if (dbProduct && !isNaN(Number(dbProduct.price)) && Number(dbProduct.price) > 0) {
              unitPrice = Number(dbProduct.price);
            }
          } catch (dbErr) {
            // Keep item price if DB lookup fails
          }
        }
        if (unitPrice <= 0 && item.pricePerKg) {
          unitPrice = Number(item.pricePerKg);
        }
        if (unitPrice <= 0 && item.price) {
          unitPrice = Number(item.price);
        }

        const itemTotal = Math.round(unitPrice * qty * 100) / 100;
        verifiedSubtotal += itemTotal;

        verifiedItems.push({
          productId: pId,
          productName: item.productName || item.name || 'Produce Item',
          pricePerKg: unitPrice,
          qtyKg: qty,
          itemTotal: itemTotal,
          farmerId: item.farmerId || 'F001',
          farmerName: item.farmerName || 'Farmer'
        });
      }
    }

    verifiedSubtotal = Math.round(verifiedSubtotal);

    // Resolve destination coordinates
    let dest = null;
    const lat = Number(latitude);
    const lon = Number(longitude);
    const hasValidCoords = !isNaN(lat) && !isNaN(lon) && lat >= -90 && lat <= 90 && lon >= -180 && lon <= 180;

    if (hasValidCoords) {
      dest = {
        name: deliveryLocation || 'Customer Selected Location',
        latitude: lat,
        longitude: lon,
        defaultKm: null
      };
    } else {
      dest = this.resolveLocationCoords(deliveryLocation);
    }

    // Origin factory coordinates
    const origin = this.getFactoryLocation();

    // Check if customer is effectively at the factory location
    let distanceKm = 0;
    if (Math.abs(origin.latitude - dest.latitude) < 0.0001 && Math.abs(origin.longitude - dest.longitude) < 0.0001) {
      distanceKm = 0.5;
    } else {
      distanceKm = await this.calculateRouteDistance(origin, dest, dest.defaultKm);
    }

    // Calculate delivery charge
    const deliveryCharge = this.calculateDeliveryCharge(distanceKm);
    const totalAmount = verifiedSubtotal + deliveryCharge;

    return {
      success: true,
      distanceKm: distanceKm,
      deliveryCharge: deliveryCharge,
      currency: 'INR',
      subtotal: verifiedSubtotal,
      totalAmount: totalAmount,
      factoryLocation: origin,
      deliveryLocation: dest.name || deliveryLocation || 'Bhimavaram',
      coordinates: {
        latitude: dest.latitude,
        longitude: dest.longitude
      },
      items: verifiedItems
    };
  }
}

module.exports = new DeliveryService();
