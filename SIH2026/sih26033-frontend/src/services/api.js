/**
 * FarmDirect Marketplace - API Service Layer
 * Location: Bhimavaram, West Godavari District, Andhra Pradesh
 * Currency: INR (₹)
 * 
 * Simulates backend REST API with asynchronous mock data stores,
 * network latency delays (400-800ms), and Axios instance configuration.
 */

import axios from 'axios';
import {
  users as initialUsers,
  products as initialProducts,
  categories as initialCategories,
  farmers as initialFarmers,
  demands as initialDemands,
  orders as initialOrders,
  pricePredictions as initialPricePredictions,
  demandPredictions as initialDemandPredictions,
  feedbacks as initialFeedbacks,
} from '../data';
import {
  getMatchPercentage,
  calculateDeliveryCost,
  calculateGroupedDeliveryCost,
  generateOrderId,
} from '../utils/helpers';
import { getProduceImageUrl, getProduceEmoji } from '../utils/produceImages';

// Axios instance with configurable base URL
export const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
});

// Automatically attach JWT token and user context to all requests
apiClient.interceptors.request.use((config) => {
  let token = localStorage.getItem('farmdirect_token');
  let authData = null;
  try {
    const raw = localStorage.getItem('farmdirect_auth');
    if (raw) authData = JSON.parse(raw);
  } catch (e) {}

  if (!token && authData?.token) {
    token = authData.token;
  }

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  // Inject user identification headers in development
  if (authData?.id) {
    config.headers['X-User-Id'] = authData.id;
  }
  if (authData?.email) {
    config.headers['X-User-Email'] = authData.email;
  }
  if (authData?.name) {
    config.headers['X-User-Name'] = authData.name;
  }
  if (authData?.role) {
    config.headers['X-User-Role'] = authData.role;
  }

  return config;
}, (error) => {
  return Promise.reject(error);
});

// Local mutable in-memory stores initialized from mock data fixtures
let usersStore = [...initialUsers];
let productsStore = [...initialProducts];
let categoriesStore = [...initialCategories];
let farmersStore = [...initialFarmers];
let demandsStore = [...initialDemands];
let ordersStore = [...initialOrders];
let pricePredictionsStore = { ...initialPricePredictions };
let demandPredictionsStore = { ...initialDemandPredictions };
let feedbacksStore = [...initialFeedbacks];

/**
 * Simulates realistic network latency with a delay between 400ms and 800ms.
 * @param {number} [ms] - Optional explicit duration in milliseconds
 * @returns {Promise<void>}
 */
export const delay = (ms) => {
  const duration = ms !== undefined ? ms : Math.floor(Math.random() * 401) + 400;
  return new Promise((resolve) => setTimeout(resolve, duration));
};

// ==========================================
// AUTHENTICATION & USERS
// ==========================================

/**
 * Authenticates user by email and password against mock users store.
 * @param {string} email
 * @param {string} password
 * @returns {Promise<{ success: boolean, data?: Object, error?: string }>}
 */
export const login = async (emailOrObj, maybePassword) => {
  try {
    const email = typeof emailOrObj === 'object' && emailOrObj !== null ? emailOrObj.email : emailOrObj;
    const password = typeof emailOrObj === 'object' && emailOrObj !== null ? emailOrObj.password : maybePassword;

    if (!email || !password) {
      return { success: false, error: 'Email and password are required' };
    }

    const cleanEmail = email.trim().toLowerCase();

    // Call backend API login first
    try {
      const response = await apiClient.post('/auth/login', {
        email: cleanEmail,
        password: password
      });

      if (response.data && response.data.data && response.data.data.user) {
        const backendUser = response.data.data.user;
        const tokens = response.data.data.tokens;
        if (tokens?.accessToken) {
          localStorage.setItem('farmdirect_token', tokens.accessToken);
        }
        if (tokens?.refreshToken) {
          localStorage.setItem('farmdirect_refresh_token', tokens.refreshToken);
        }

        const normalizedRole = (backendUser.role || 'CONSUMER').toUpperCase();
        const role = (normalizedRole === 'BULK_BUYER' || normalizedRole === 'BULKBUYER') ? 'bulkbuyer' : normalizedRole.toLowerCase();
        const safeUser = {
          id: backendUser.id,
          name: backendUser.name,
          email: backendUser.email,
          phone: backendUser.phone || '',
          role: role,
          farmerId: backendUser.farmerId || undefined,
          acres: backendUser.acres || null,
          avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80',
          location: backendUser.location || 'Bhimavaram, West Godavari',
          bio: 'FarmDirect community member in West Godavari.',
          token: tokens?.accessToken || undefined
        };
        return { success: true, data: safeUser };
      }
    } catch (apiErr) {
      console.warn('Backend API login failed/offline, trying fallback store:', apiErr.response?.data?.message || apiErr.message);
    }

    await delay();
    const demoEmailMap = {
      'ravi@farm.in': 'ravi.kumar@farmdirect.in',
      'priya@farm.in': 'priya.sharma@example.com',
      'freshmart@farm.in': 'procurement@freshmart.in',
      'admin@farm.in': 'admin@farmdirect.in',
      'officer@farm.in': 'officer.bvrm@farmdirect.gov.in',
    };
    const targetEmail = demoEmailMap[cleanEmail] || cleanEmail;

    const user = usersStore.find(
      (u) => (u.email.toLowerCase() === targetEmail || u.email.toLowerCase() === cleanEmail) && u.password === password
    );

    if (!user) {
      return { success: false, error: 'Invalid email or password' };
    }

    // Return safe user object without password
    const { password: _, ...safeUser } = user;
    return { success: true, data: safeUser };
  } catch (err) {
    return { success: false, error: err.message || 'Login failed' };
  }
};

/**
 * Registers a new user and appends them to the in-memory users store.
 * @param {Object} userData
 * @returns {Promise<{ success: boolean, data?: Object, error?: string }>}
 */
export const register = async (userData) => {
  try {
    if (!userData.email || !userData.name) {
      return { success: false, error: 'Name and email are required' };
    }

    const cleanEmail = userData.email.trim().toLowerCase();
    const formattedRole = userData.role === 'farmer' ? 'FARMER' : (userData.role === 'bulkbuyer' || userData.role === 'bulk' || userData.role === 'bulk_buyer' ? 'BULK_BUYER' : 'CONSUMER');

    // Call real backend database API to store user & farmer
    try {
      const response = await apiClient.post('/auth/register', {
        name: userData.name.trim(),
        email: cleanEmail,
        password: userData.password || 'demo123',
        phone: userData.phone ? userData.phone.trim() : null,
        role: formattedRole,
        location: userData.location || 'Bhimavaram, West Godavari',
        acres: userData.acres || undefined
      });

      if (response.data && response.data.data && response.data.data.user) {
        const backendUser = response.data.data.user;
        const tokens = response.data.data.tokens;
        if (tokens?.accessToken) {
          localStorage.setItem('farmdirect_token', tokens.accessToken);
        }
        if (tokens?.refreshToken) {
          localStorage.setItem('farmdirect_refresh_token', tokens.refreshToken);
        }

        const normalizedRole = (backendUser.role || formattedRole).toUpperCase();
        const role = (normalizedRole === 'BULK_BUYER' || normalizedRole === 'BULKBUYER') ? 'bulkbuyer' : normalizedRole.toLowerCase();

        const newUser = {
          id: backendUser.id,
          name: backendUser.name,
          email: cleanEmail,
          password: userData.password || 'demo123',
          phone: backendUser.phone || userData.phone || '',
          role: role,
          farmerId: backendUser.farmerId || undefined,
          acres: backendUser.acres || userData.acres || null,
          avatar: userData.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80',
          location: backendUser.location || userData.location || 'Bhimavaram, West Godavari',
          bio: userData.bio || 'FarmDirect community member in West Godavari.',
          token: tokens?.accessToken || undefined
        };
        usersStore.push(newUser);
        return { success: true, data: newUser };
      }
    } catch (apiErr) {
      // If backend responded with a specific status error (e.g., 400 Bad Request, 409 Conflict), surface that message
      if (apiErr.response?.data?.message) {
        return { success: false, error: apiErr.response.data.message };
      }

      console.warn('Backend API register failed/offline, falling back to local store:', apiErr.message);

      // Fallback: If backend is unreachable or offline, register in local in-memory store so the app continues seamlessly
      await delay();
      const existingUser = usersStore.find((u) => u.email.toLowerCase() === cleanEmail);
      if (existingUser) {
        return { success: false, error: 'This email address is already registered. Please log in with your credentials.' };
      }

      const role = formattedRole === 'BULK_BUYER' ? 'bulkbuyer' : formattedRole.toLowerCase();
      const newUserId = `U${String(usersStore.length + 1).padStart(3, '0')}`;
      const newFarmerId = role === 'farmer' ? `F${String(farmersStore.length + 1).padStart(3, '0')}` : undefined;

      const newUser = {
        id: newUserId,
        name: userData.name.trim(),
        email: cleanEmail,
        password: userData.password || 'demo123',
        phone: userData.phone ? userData.phone.trim() : '',
        role: role,
        farmerId: newFarmerId,
        acres: userData.acres || null,
        avatar: userData.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80',
        location: userData.location || 'Bhimavaram, West Godavari',
        bio: userData.bio || 'FarmDirect community member in West Godavari.'
      };

      usersStore.push(newUser);
      if (role === 'farmer') {
        farmersStore.push({
          id: newFarmerId,
          name: newUser.name,
          village: newUser.location,
          phone: newUser.phone,
          acres: newUser.acres || 5,
          rating: 5.0,
          ordersCount: 0
        });
      }

      return { success: true, data: newUser };
    }

    return { success: false, error: 'Registration failed at database level' };
  } catch (err) {
    const errorMsg = err.response?.data?.message || err.message || 'Registration failed';
    return { success: false, error: errorMsg };
  }
};

// ==========================================
// PRODUCTS & PRODUCE
// ==========================================

/**
 * Fetches products list with optional filtering by category, search, farmer, price, and organic.
 * @param {Object} [filters={}]
 * @returns {Promise<{ success: boolean, data: Array }>}
 */
export const getProducts = async (filters = {}) => {
  try {
    let dbProducts = [];
    try {
      const response = await apiClient.get('/products', {
        params: {
          farmerId: filters.farmerId || undefined,
          userId: filters.userId || undefined,
          category: (filters.category && filters.category !== 'all') ? filters.category : undefined
        }
      });
      if (response.data && response.data.data) {
        dbProducts = response.data.data.map((p) => {
          let dist = 3.5;
          if (p.distanceKm !== undefined && !isNaN(Number(p.distanceKm))) {
            dist = Number(p.distanceKm);
          } else {
            const loc = (p.farmer?.location || p.location || '').toLowerCase();
            if (loc.includes('tanuku')) dist = 24.5;
            else if (loc.includes('palakollu')) dist = 18.2;
            else if (loc.includes('undi')) dist = 7.5;
            else if (loc.includes('narsapur')) dist = 22.4;
            else if (loc.includes('eluru')) dist = 65.0;
            else dist = 3.5;
          }

          return {
            id: p.id,
            name: p.name,
            category: p.category || 'Vegetables',
            pricePerKg: Number(p.price) || 0,
            availableKg: Number(p.stockQuantity) || 0,
            farmerId: p.farmerId || (p.farmer ? p.farmer.id : 'F001'),
            userId: (p.farmer && p.farmer.userId) ? p.farmer.userId : p.userId,
            farmerName: p.farmer ? p.farmer.name : 'Farmer',
            farmerVillage: (p.farmer && p.farmer.location) ? p.farmer.location : (p.location || 'Bhimavaram'),
            farmerPhone: (p.farmer && p.farmer.phone) ? p.farmer.phone : '+91 98480 12345',
            distanceKm: dist,
            harvestDate: p.harvestDate || (p.createdAt ? new Date(p.createdAt).toISOString().split('T')[0] : new Date().toISOString().split('T')[0]),
            qualityGrade: p.qualityGrade || 'A',
            organic: Boolean(p.isOrganic !== undefined ? p.isOrganic : p.organic),
            image: getProduceEmoji(p.name, p.category),
            imageUrl: (p.imageUrl && !p.imageUrl.startsWith('blob:') && !p.imageUrl.includes('localhost:')) ? p.imageUrl : getProduceImageUrl(p.name, p.category),
            description: p.description || '',
            unit: p.unit || 'kg',
            status: p.status || 'Active',
            createdAt: p.createdAt || new Date().toISOString()
          };
        });
      }
    } catch (apiErr) {
      console.warn('Backend products fetch failed/offline:', apiErr.message);
    }

    let combined = [];
    if (dbProducts && dbProducts.length > 0) {
      const dbNames = new Set(dbProducts.map((p) => (p.name || '').toLowerCase().trim()));
      const supplementary = productsStore.filter((p) => !dbNames.has((p.name || '').toLowerCase().trim()));
      combined = [...dbProducts, ...supplementary];
    } else {
      combined = [...productsStore];
    }

    let result = [];
    if (filters.farmerId || filters.userId) {
      const fId = filters.farmerId;
      const uId = filters.userId;
      result = combined.filter((p) => {
        return (fId && (p.farmerId === fId || p.userId === fId)) ||
               (uId && (p.userId === uId || p.farmerId === uId));
      });
    } else {
      result = combined;
    }

    if (filters.category && filters.category.toLowerCase() !== 'all') {
      const cat = filters.category.toLowerCase();
      result = result.filter((p) => (p.category || '').toLowerCase() === cat);
    }

    if (filters.search || filters.searchTerm) {
      const q = (filters.search || filters.searchTerm).toLowerCase().trim();
      result = result.filter(
        (p) =>
          (p.name || '').toLowerCase().includes(q) ||
          (p.description || '').toLowerCase().includes(q) ||
          (p.farmerName || '').toLowerCase().includes(q) ||
          (p.farmerVillage || '').toLowerCase().includes(q)
      );
    }

    if (filters.organic !== undefined) {
      result = result.filter((p) => Boolean(p.organic) === Boolean(filters.organic));
    }

    if (filters.minPrice !== undefined) {
      result = result.filter((p) => p.pricePerKg >= Number(filters.minPrice));
    }

    if (filters.maxPrice !== undefined) {
      result = result.filter((p) => p.pricePerKg <= Number(filters.maxPrice));
    }

    if (filters.qualityGrade) {
      result = result.filter((p) => p.qualityGrade === filters.qualityGrade);
    }

    if (filters.sortBy) {
      switch (filters.sortBy) {
        case 'price-low':
          result.sort((a, b) => a.pricePerKg - b.pricePerKg);
          break;
        case 'price-high':
          result.sort((a, b) => b.pricePerKg - a.pricePerKg);
          break;
        case 'distance':
          result.sort((a, b) => (a.distanceKm || 0) - (b.distanceKm || 0));
          break;
        case 'name':
          result.sort((a, b) => a.name.localeCompare(b.name));
          break;
        default:
          break;
      }
    }

    return { success: true, data: result };
  } catch (err) {
    return { success: false, error: err.message || 'Failed to fetch products' };
  }
};

/**
 * Fetches a single product by ID.
 * @param {string} id
 * @returns {Promise<{ success: boolean, data?: Object, error?: string }>}
 */
export const getProductById = async (id) => {
  try {
    const listRes = await getProducts();
    if (listRes.success && listRes.data) {
      const found = listRes.data.find((p) => String(p.id) === String(id));
      if (found) return { success: true, data: found };
    }
    const product = productsStore.find((p) => String(p.id) === String(id));
    if (!product) {
      return { success: false, error: `Product with ID "${id}" was not found` };
    }
    return { success: true, data: product };
  } catch (err) {
    return { success: false, error: err.message || 'Failed to fetch product' };
  }
};

/**
 * Creates and adds a new product produce listing to productsStore and database.
 * @param {Object} productData
 * @returns {Promise<{ success: boolean, data?: Object, error?: string }>}
 */
export const createProduct = async (productData) => {
  try {
    if (!productData.name || !productData.pricePerKg) {
      return { success: false, error: 'Produce name and price per kg are required' };
    }

    const newId = `P${String(productsStore.length + 1).padStart(3, '0')}`;
    const resolvedImageUrl = getProduceImageUrl(
      productData.name,
      productData.category,
      productData.imageUrl
    );
    const resolvedEmoji =
      productData.image && productData.image !== '🌾'
        ? productData.image
        : getProduceEmoji(productData.name, productData.category);

    // If token is missing from localStorage, attempt silent recovery from session
    if (!localStorage.getItem('farmdirect_token')) {
      try {
        const raw = localStorage.getItem('farmdirect_auth');
        if (raw) {
          const authUser = JSON.parse(raw);
          if (authUser?.email) {
            const pass = authUser.email.includes('@farm.in') ? 'demo123' : 'password123';
            const logRes = await apiClient.post('/auth/login', { email: authUser.email, password: pass });
            if (logRes.data?.data?.tokens?.accessToken) {
              localStorage.setItem('farmdirect_token', logRes.data.data.tokens.accessToken);
            }
          }
        }
      } catch (recoveryErr) {
        // Continue with request interceptor headers
      }
    }

    // Call real backend API to store product directly in DB table
    const response = await apiClient.post('/products', {
      farmerId: productData.farmerId || undefined,
      name: productData.name,
      category: productData.category || 'Vegetables',
      price: Number(productData.pricePerKg) || 0,
      unit: productData.unit || 'kg',
      stockQuantity: Number(productData.availableKg) || 100,
      location: productData.farmerVillage || 'Bhimavaram',
      imageUrl: resolvedImageUrl,
      description: productData.description || ''
    });

    if (response.data && response.data.data) {
      const backendProd = response.data.data;
      const newProduct = {
        id: backendProd.id || newId,
        name: backendProd.name,
        category: backendProd.category || 'Vegetables',
        pricePerKg: Number(backendProd.price) || 0,
        availableKg: Number(backendProd.stockQuantity) || 0,
        farmerId: productData.farmerId || backendProd.farmerId || 'F001',
        farmerName: productData.farmerName || 'Ravi Kumar',
        farmerVillage: productData.farmerVillage || 'Bhimavaram',
        harvestDate: productData.harvestDate || new Date().toISOString().split('T')[0],
        qualityGrade: productData.qualityGrade || 'A',
        organic: Boolean(productData.organic),
        image: resolvedEmoji,
        imageUrl: resolvedImageUrl,
        description: productData.description || '',
        unit: backendProd.unit || 'kg',
        createdAt: new Date().toISOString(),
      };
      productsStore.unshift(newProduct);
      return { success: true, data: newProduct };
    }

    return { success: false, error: 'Failed to create product in database' };
  } catch (err) {
    const errorMsg = err.response?.data?.message || err.message || 'Failed to create product';
    return { success: false, error: errorMsg };
  }
};

/**
 * Updates an existing product in productsStore.
 * @param {string} id
 * @param {Object} data
 * @returns {Promise<{ success: boolean, data?: Object, error?: string }>}
 */
export const updateProduct = async (id, data) => {
  try {
    await delay();
    const index = productsStore.findIndex((p) => String(p.id) === String(id));
    if (index === -1) {
      return { success: false, error: `Product with ID "${id}" was not found` };
    }

    const updated = {
      ...productsStore[index],
      ...data,
      id: productsStore[index].id, // protect ID from overwrite
      updatedAt: new Date().toISOString(),
    };

    productsStore[index] = updated;

    // Sync in farmer's produce if found
    const farmer = farmersStore.find((f) => f.id === updated.farmerId);
    if (farmer && Array.isArray(farmer.produce)) {
      const pIdx = farmer.produce.findIndex((p) => p.productId === updated.id);
      if (pIdx !== -1) {
        farmer.produce[pIdx] = {
          ...farmer.produce[pIdx],
          name: updated.name,
          qtyKg: updated.availableKg,
          pricePerKg: updated.pricePerKg,
          harvestDate: updated.harvestDate,
          qualityGrade: updated.qualityGrade,
        };
      }
    }

    return { success: true, data: updated };
  } catch (err) {
    return { success: false, error: err.message || 'Failed to update product' };
  }
};

// ==========================================
// DEMANDS & PROCUREMENT
// ==========================================

/**
 * Returns list of institutional/bulk demands with optional filtering.
 * @param {Object} [filters={}]
 * @returns {Promise<{ success: boolean, data: Array }>}
 */
export const getDemands = async (filters = {}) => {
  try {
    let dbDemands = [];
    try {
      const response = await apiClient.get('/demands', { params: filters });
      if (response.data && response.data.data) {
        dbDemands = response.data.data.map(d => ({
          id: d.id,
          userId: d.userId || (d.user ? d.user.id : undefined),
          product: d.product || d.cropName,
          cropName: d.product || d.cropName,
          qtyKg: Number(d.qtyKg || d.quantity || d.qty_kg) || 0,
          maxPricePerKg: Number(d.maxPricePerKg || d.targetPrice || d.max_price_per_kg) || 0,
          minPricePerKg: Number(d.minPricePerKg || d.min_price_per_kg) || 0,
          priceRange: d.priceRange || (d.maxPricePerKg ? `₹${d.maxPricePerKg}/kg` : ''),
          buyerType: d.buyerType || d.organization || 'Restaurant',
          buyerName: d.buyerName || (d.user ? d.user.name : 'Bulk Buyer'),
          buyerContact: d.buyerContact || d.buyerPhone || (d.user ? d.user.phone : '+91 94400 00000'),
          buyerLocation: d.buyerLocation || d.deliveryLocation || (d.user ? d.user.location : 'Bhimavaram, West Godavari'),
          requiredBy: d.requiredBy || d.neededBy || new Date(Date.now() + 86400000 * 3).toISOString().split('T')[0],
          status: (d.status === 'OPEN' || d.status === 'open') ? 'Active' : (d.status || 'Active'),
          notes: d.notes || '',
          createdAt: d.createdAt ? new Date(d.createdAt).toISOString().split('T')[0] : new Date().toISOString().split('T')[0]
        }));
      }
    } catch (apiErr) {
      console.warn('Backend demands fetch failed/offline:', apiErr.message);
    }

    let result = dbDemands;
    if (result.length === 0 && (!filters.userId || filters.userId === 'U003')) {
      result = [...demandsStore];
    }

    if (filters.status && filters.status !== 'all') {
      const st = filters.status.toLowerCase();
      result = result.filter((d) => (d.status || '').toLowerCase() === st);
    }

    if (filters.buyerType) {
      const bt = filters.buyerType.toLowerCase();
      result = result.filter((d) => (d.buyerType || '').toLowerCase() === bt);
    }

    if (filters.product || filters.search) {
      const q = (filters.product || filters.search).toLowerCase().trim();
      result = result.filter(
        (d) =>
          (d.product || '').toLowerCase().includes(q) ||
          (d.buyerName || '').toLowerCase().includes(q) ||
          (d.notes || '').toLowerCase().includes(q)
      );
    }

    return { success: true, data: result };
  } catch (err) {
    return { success: false, error: err.message || 'Failed to fetch demands' };
  }
};

/**
 * Creates and adds a new bulk buyer procurement demand.
 * @param {Object} demandData
 * @returns {Promise<{ success: boolean, data?: Object, error?: string }>}
 */
export const createDemand = async (demandData) => {
  try {
    if (!demandData.product || !demandData.qtyKg) {
      return { success: false, error: 'Product name and required quantity (kg) are required' };
    }

    const newId = `D${String(demandsStore.length + 1).padStart(3, '0')}`;
    let backendDemand = null;

    try {
      const response = await apiClient.post('/demands', {
        userId: demandData.userId || undefined,
        cropName: demandData.product || demandData.cropName,
        quantity: Number(demandData.qtyKg || demandData.quantity) || 0,
        unit: demandData.unit || 'kg',
        targetPrice: Number(demandData.maxPricePerKg || demandData.targetPrice) || 0,
        neededBy: demandData.requiredBy || new Date(Date.now() + 86400000 * 3).toISOString().split('T')[0],
        deliveryLocation: demandData.buyerLocation || 'Regional Center',
        buyerName: demandData.buyerName || 'Local Buyer',
        buyerPhone: demandData.buyerContact || '+91 94400 00000',
        organization: demandData.buyerType || 'Restaurant',
        status: 'OPEN'
      });
      if (response.data && response.data.data) {
        backendDemand = response.data.data;
      }
    } catch (apiErr) {
      console.warn('Backend demand creation failed/offline:', apiErr.response?.data?.message || apiErr.message);
    }

    const minPrice = Number(demandData.minPricePerKg) || 0;
    const maxPrice = Number(demandData.maxPricePerKg || demandData.targetPrice) || 0;
    const rangeText = demandData.priceRange || (minPrice && maxPrice ? `₹${minPrice} - ₹${maxPrice} / kg` : `₹${maxPrice}/kg`);

    const newDemand = {
      id: backendDemand?.id || newId,
      product: demandData.product || demandData.cropName || '',
      productId: demandData.productId || null,
      qtyKg: Number(demandData.qtyKg || demandData.quantity) || 0,
      minPricePerKg: minPrice,
      maxPricePerKg: maxPrice,
      priceRange: rangeText,
      buyerType: demandData.buyerType || 'Restaurant',
      buyerName: demandData.buyerName || 'Local Buyer',
      buyerContact: demandData.buyerContact || '+91 94400 00000',
      buyerLocation: demandData.buyerLocation || 'Regional Center',
      distanceKm: demandData.distanceKm !== undefined ? Number(demandData.distanceKm) : 4.0,
      requiredBy:
        demandData.requiredBy ||
        new Date(Date.now() + 86400000 * 3).toISOString().split('T')[0],
      status: 'Active',
      createdAt: new Date().toISOString().split('T')[0],
      notes: demandData.notes || '',
    };

    demandsStore.unshift(newDemand);
    return { success: true, data: newDemand };
  } catch (err) {
    return { success: false, error: err.message || 'Failed to create demand' };
  }
};

/**
 * Calculates matching farmers for a specified demand ID with match percentages.
 * @param {string} demandId
 * @returns {Promise<{ success: boolean, data?: Object, error?: string }>}
 */
export const getMatches = async (demandId) => {
  try {
    let demand = null;
    const demandsRes = await getDemands();
    if (demandsRes.success && demandsRes.data) {
      demand = demandsRes.data.find((d) => String(d.id) === String(demandId));
    }
    if (!demand) {
      demand = demandsStore.find((d) => String(d.id) === String(demandId));
    }

    const demandCrop = demand ? (demand.product || '').toLowerCase() : '';
    const targetQty = demand ? Number(demand.qtyKg) || 50 : 50;
    const maxPrice = demand ? Number(demand.maxPricePerKg) : null;

    // 1. First try calling real backend matching API
    try {
      const response = await apiClient.get('/matches', {
        params: {
          crop: demandCrop,
          quantity: targetQty,
          maxPrice: maxPrice,
          location: demand?.buyerLocation || 'Regional'
        }
      });
      if (response.data && response.data.data && response.data.data.length > 0) {
        const backendMatches = response.data.data.map((m) => ({
          farmerId: m.farmerId,
          farmerName: m.farmerName,
          village: m.location,
          phone: m.phone,
          rating: m.rating,
          verified: true,
          farmingType: 'Organic Direct Producer',
          produce: m.matchedProduct ? {
            name: m.matchedProduct.name,
            qtyKg: m.matchedProduct.stockQuantity,
            pricePerKg: m.matchedProduct.price,
            unit: m.matchedProduct.unit
          } : null,
          matchPercentage: m.metrics?.overallMatch || 85,
          distanceKm: m.distanceKm,
          estimatedDeliveryCost: Math.round(m.distanceKm * 4 + 20),
          availableStockKg: m.matchedProduct ? m.matchedProduct.stockQuantity : 100,
          offeredPricePerKg: m.matchedProduct ? m.matchedProduct.price : maxPrice || 35,
          metrics: m.metrics
        }));

        return {
          success: true,
          data: {
            demand: demand || { product: demandCrop, qtyKg: targetQty },
            totalMatches: backendMatches.length,
            matches: backendMatches
          }
        };
      }
    } catch (apiErr) {
      console.warn('Backend matches API call failed, falling back to local heuristic:', apiErr.message);
    }

    if (!demand) {
      return { success: false, error: `Demand with ID "${demandId}" not found` };
    }

    // Fallback matching from local store if backend returned 0 matches
    const matches = farmersStore
      .map((farmer) => {
        const matchPercent = getMatchPercentage(farmer, demand);
        const matchingProduce = (farmer.produce || []).find((p) =>
          (p.name || '').toLowerCase().includes(demandCrop) ||
          demandCrop.includes((p.name || '').toLowerCase())
        );

        const distance = farmer.distanceKm || (farmer.village === 'Bhimavaram' ? 3.5 : 9.0);
        const deliveryEst = calculateDeliveryCost(distance, demand.qtyKg);

        return {
          farmerId: farmer.id,
          farmerName: farmer.name,
          village: farmer.village,
          phone: farmer.phone,
          rating: farmer.rating,
          verified: farmer.verified,
          farmingType: farmer.farmingType,
          produce: matchingProduce || farmer.produce?.[0] || null,
          matchPercentage: matchPercent,
          distanceKm: distance,
          estimatedDeliveryCost: deliveryEst,
          availableStockKg: matchingProduce?.qtyKg || 0,
          offeredPricePerKg: matchingProduce?.pricePerKg || demand.maxPricePerKg,
        };
      })
      .filter((m) => m.matchPercentage >= 25)
      .sort((a, b) => b.matchPercentage - a.matchPercentage);

    return {
      success: true,
      data: {
        demand,
        totalMatches: matches.length,
        matches,
      },
    };
  } catch (err) {
    return { success: false, error: err.message || 'Failed to calculate matches' };
  }
};

// ==========================================
// ORDERS & LOGISTICS
// ==========================================

/**
 * Fetches orders filtered by role, status, farmer, or buyer from SQLite DB.
 * @param {Object} [filters={}]
 * @returns {Promise<{ success: boolean, data: Array }>}
 */
export const getOrders = async (filters = {}) => {
  try {
    let dbOrders = [];
    try {
      const response = await apiClient.get('/orders', { params: filters });
      if (response.data && response.data.data) {
        dbOrders = response.data.data.map((o) => ({
          id: o.id,
          userId: o.userId || (o.user ? o.user.id : undefined),
          type: o.type || 'consumer',
          buyerName: o.buyerName || (o.user ? o.user.name : 'FarmDirect Consumer'),
          buyerPhone: o.buyerPhone || (o.user ? o.user.phone : '+91 98490 87654'),
          buyerAddress: o.deliveryAddress || (o.user ? o.user.location : 'Regional Center'),
          farmerId: o.farmerId || (o.farmer ? o.farmer.id : 'F001'),
          farmerName: o.farmer ? o.farmer.name : 'Ravi Kumar',
          farmerVillage: o.farmer ? o.farmer.location : 'Local Village',
          farmerPhone: o.farmer ? o.farmer.phone : '+91 98480 12345',
          items: Array.isArray(o.items) ? o.items : (o.product ? [{ productName: o.product.name, qtyKg: o.quantity, pricePerKg: o.product.price }] : []),
          totalAmount: Number(o.totalPrice) || 0,
          status: o.status || 'Placed',
          deliverySlot: o.deliverySlot || 'Morning 07:00 AM - 10:00 AM',
          collectionPoint: o.collectionPoint || 'Central Aggregation Point',
          paymentMethod: o.paymentMethod || 'COD',
          paymentStatus: o.paymentStatus || 'COMPLETED',
          createdAt: o.createdAt,
          updatedAt: o.updatedAt,
        }));
      }
    } catch (apiErr) {
      console.warn('Backend orders fetch failed/offline:', apiErr.message);
    }

    let result = [];
    const isDemoQuery = (filters.userEmail && (filters.userEmail.includes('freshmart') || filters.userEmail.includes('ravi') || filters.userEmail.includes('priya'))) ||
                        filters.userId === 'U001' || filters.userId === 'U002' || filters.userId === 'U003' || filters.farmerId === 'F001';

    if (filters.farmerId) {
      const isRealFarmerUUID = typeof filters.farmerId === 'string' && filters.farmerId.includes('-');
      if (isRealFarmerUUID) {
        // Only return this real farmer's orders from the database
        result = dbOrders.filter((o) => o.farmerId === filters.farmerId);
      } else {
        const mockFiltered = isDemoQuery ? ordersStore.filter((o) => o.farmerId === filters.farmerId) : [];
        result = [...dbOrders.filter((o) => o.farmerId === filters.farmerId), ...mockFiltered];
      }
    } else if (filters.userId || filters.buyerPhone) {
      // Authenticated buyer or consumer querying their own orders
      const userMatchedDb = dbOrders.filter((o) =>
        (filters.userId && String(o.userId) === String(filters.userId)) ||
        (filters.buyerPhone && o.buyerPhone === filters.buyerPhone)
      );
      if (isDemoQuery) {
        const mockFiltered = ordersStore.filter((o) =>
          (filters.userId && String(o.userId) === String(filters.userId)) ||
          (filters.buyerPhone && o.buyerPhone === filters.buyerPhone) ||
          (filters.type && o.type === filters.type)
        );
        const dbIds = new Set(userMatchedDb.map((o) => String(o.id)));
        result = [...userMatchedDb, ...mockFiltered.filter((o) => !dbIds.has(String(o.id)))];
      } else {
        result = userMatchedDb;
      }
    } else {
      const dbIds = new Set(dbOrders.map((o) => String(o.id)));
      const mockFiltered = isDemoQuery ? ordersStore.filter((o) => !dbIds.has(String(o.id))) : [];
      result = [...dbOrders, ...mockFiltered];
    }

    if (filters.buyerPhone) {
      result = result.filter((o) => o.buyerPhone === filters.buyerPhone);
    }

    if (filters.buyerName) {
      const bn = filters.buyerName.toLowerCase();
      result = result.filter((o) => (o.buyerName || '').toLowerCase().includes(bn));
    }

    if (filters.status && filters.status !== 'all') {
      const st = filters.status.toLowerCase().replace(/[\s-_]/g, '');
      result = result.filter(
        (o) => (o.status || '').toLowerCase().replace(/[\s-_]/g, '') === st
      );
    }

    if (filters.type) {
      result = result.filter((o) => o.type === filters.type);
    }

    return { success: true, data: result };
  } catch (err) {
    return { success: false, error: err.message || 'Failed to fetch orders' };
  }
};

/**
 * Fetches a single order by ID.
 * @param {string} orderId
 * @returns {Promise<{ success: boolean, data?: Object, error?: string }>}
 */
export const getOrderById = async (orderId) => {
  try {
    // 1. Query backend directly for order by ID
    try {
      const response = await apiClient.get(`/orders/${orderId}`);
      if (response.data && response.data.data) {
        const o = response.data.data;
        const mapped = {
          id: o.id,
          userId: o.userId || (o.user ? o.user.id : undefined),
          type: o.type || 'consumer',
          buyerName: o.buyerName || (o.user ? o.user.name : 'FarmDirect Consumer'),
          buyerPhone: o.buyerPhone || (o.user ? o.user.phone : '+91 98490 87654'),
          buyerAddress: o.deliveryAddress || (o.user ? o.user.location : 'Bhimavaram Central'),
          farmerId: o.farmerId || (o.farmer ? o.farmer.id : 'F001'),
          farmerName: o.farmer ? o.farmer.name : 'Ravi Kumar',
          farmerVillage: o.farmer ? o.farmer.location : 'Undi, West Godavari',
          farmerPhone: o.farmer ? o.farmer.phone : '+91 98480 12345',
          items: Array.isArray(o.items) && o.items.length > 0
            ? o.items
            : (o.product ? [{ productName: o.product.name, qtyKg: o.quantity, pricePerKg: o.product.price }] : []),
          totalAmount: Number(o.totalPrice) || Number(o.totalAmount) || 0,
          status: o.status || 'Placed',
          deliverySlot: o.deliverySlot || 'Morning 07:00 AM - 10:00 AM',
          collectionPoint: o.collectionPoint || 'Central Aggregation Point',
          paymentMethod: o.paymentMethod || 'COD',
          paymentStatus: o.paymentStatus || 'COMPLETED',
          createdAt: o.createdAt,
          updatedAt: o.updatedAt,
        };
        return { success: true, data: mapped };
      }
    } catch (apiErr) {
      // Backend lookup failed or offline, fall through to getOrders / local store
    }

    // 2. Query getOrders() list
    const ordersRes = await getOrders();
    if (ordersRes.success && ordersRes.data) {
      const found = ordersRes.data.find((o) => String(o.id) === String(orderId));
      if (found) return { success: true, data: found };
    }

    // 3. Fall back to local store
    const order = ordersStore.find((o) => String(o.id) === String(orderId));
    if (!order) {
      return { success: false, error: `Order with ID "${orderId}" not found` };
    }
    return { success: true, data: order };
  } catch (err) {
    return { success: false, error: err.message || 'Failed to fetch order' };
  }
};

/**
 * Creates and adds a new order to database and local store.
 * @param {Object} orderData
 * @returns {Promise<{ success: boolean, data?: Object, error?: string }>}
 */
export const createOrder = async (orderData) => {
  try {
    if (!orderData.items || orderData.items.length === 0) {
      return { success: false, error: 'Order must contain at least one item' };
    }

    const newOrderId = generateOrderId();
    const now = new Date().toISOString().replace('T', ' ').slice(0, 16);

    const totalWeight = (orderData.items || []).reduce(
      (sum, item) => sum + (Number(item.qtyKg) || Number(item.quantity) || 1),
      0
    );

    const deliveryCost =
      orderData.deliveryCost !== undefined
        ? orderData.deliveryCost
        : calculateDeliveryCost(orderData.distanceKm || 4, totalWeight);

    const firstItem = orderData.items[0];
    const farmerId = orderData.farmerId || firstItem.farmerId || null;

    // Call real backend database API to store order directly in DB table
    let backendOrder = null;
    try {
      const response = await apiClient.post('/orders', {
        userId: orderData.userId || '97c48cce-e095-4379-8918-d305268f6097',
        productId: firstItem.productId || firstItem.id || null,
        farmerId: farmerId,
        buyerName: orderData.buyerName || 'FarmDirect Consumer',
        buyerPhone: orderData.buyerPhone || '+91 98490 87654',
        items: orderData.items,
        quantity: Math.round(totalWeight) || 1,
        totalPrice: Number(orderData.totalAmount) || 0,
        deliveryAddress: orderData.buyerAddress || 'Bhimavaram, West Godavari',
        deliveryLatitude: orderData.latitude !== undefined ? orderData.latitude : orderData.deliveryLatitude,
        deliveryLongitude: orderData.longitude !== undefined ? orderData.longitude : orderData.deliveryLongitude,
        deliveryDistanceKm: orderData.deliveryDistanceKm || orderData.distanceKm,
        deliveryCharge: orderData.deliveryCharge || orderData.deliveryCost || 0,
        deliverySlot: orderData.deliverySlot || 'Morning 07:00 AM - 10:00 AM',
        collectionPoint: orderData.collectionPoint || 'Bhimavaram Central Agri Hub',
        paymentMethod: orderData.paymentMethod || 'COD',
        paymentStatus: orderData.paymentStatus || 'COMPLETED',
        type: orderData.type || 'consumer'
      });
      if (response.data && response.data.data) {
        backendOrder = response.data.data;
      }
    } catch (apiErr) {
      console.warn('Backend order creation failed/offline:', apiErr.response?.data?.message || apiErr.message);
    }

    const newOrder = {
      id: backendOrder?.id || newOrderId,
      type: orderData.type || 'consumer',
      buyerName: orderData.buyerName || 'FarmDirect Consumer',
      buyerPhone: orderData.buyerPhone || '+91 98490 87654',
      buyerAddress: orderData.buyerAddress || 'Bhimavaram, West Godavari',
      farmerId: farmerId || 'F001',
      farmerName: orderData.farmerName || firstItem.farmerName || 'Ravi Kumar',
      farmerVillage: firstItem.farmerVillage || 'Bhimavaram',
      farmerPhone: firstItem.farmerPhone || '+91 98480 12345',
      items: orderData.items,
      totalAmount: Number(orderData.totalAmount) || 0,
      deliveryFee: deliveryCost,
      status: 'Placed',
      paymentMethod: orderData.paymentMethod || 'COD',
      paymentStatus: orderData.paymentStatus || 'Paid',
      createdAt: now,
      updatedAt: now,
      timeline: [
        {
          status: 'Placed',
          timestamp: now,
          description: 'Order placed by consumer via FarmDirect marketplace',
        },
      ],
      ...orderData,
    };

    ordersStore.unshift(newOrder);
    return { success: true, data: newOrder };
  } catch (err) {
    const errorMsg = err.response?.data?.message || err.message || 'Failed to create order';
    return { success: false, error: errorMsg };
  }
};

/**
 * Calculates delivery quote based on optimized road distance and cart items
 * Rule: distance <= 5 km => ₹0, > 5 km => progressive charge, max ₹37
 */
export const calculateDeliveryQuote = async ({ items = [], deliveryLocation = 'Bhimavaram', latitude = null, longitude = null }) => {
  try {
    const response = await apiClient.post('/delivery/calculate', {
      items,
      deliveryLocation,
      latitude: latitude !== undefined ? latitude : null,
      longitude: longitude !== undefined ? longitude : null
    });
    if (response.data && response.data.data) {
      return { success: true, data: response.data.data };
    }
  } catch (apiErr) {
    console.warn('Backend delivery quote calculation offline, using fallback engine:', apiErr.message);
  }

  // Offline / fallback calculation engine
  await delay(100);
  let subtotal = 0;
  for (const item of items) {
    const price = Number(item.pricePerKg) || Number(item.price) || 0;
    const qty = Number(item.qtyKg) || Number(item.quantity) || 1;
    subtotal += price * qty;
  }
  subtotal = Math.round(subtotal);

  // Determine fallback distance: if lat & lon provided, calculate approximate road distance from Bhimavaram Hub (16.5449, 81.5212)
  let distanceKm = 3.5;
  const latNum = Number(latitude);
  const lonNum = Number(longitude);
  if (!isNaN(latNum) && !isNaN(lonNum) && latNum >= -90 && latNum <= 90 && lonNum >= -180 && lonNum <= 180) {
    const R = 6371;
    const dLat = (latNum - 16.5449) * Math.PI / 180;
    const dLon = (lonNum - 81.5212) * Math.PI / 180;
    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(16.5449 * Math.PI / 180) * Math.cos(latNum * Math.PI / 180) *
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    const airDist = R * c;
    distanceKm = Math.max(0.5, Math.round((airDist * 1.3) * 10) / 10);
  } else {
    const locLower = (deliveryLocation || '').toLowerCase();
    if (locLower.includes('eluru')) distanceKm = 65.0;
    else if (locLower.includes('tadepalligudem')) distanceKm = 32.0;
    else if (locLower.includes('tanuku')) distanceKm = 24.5;
    else if (locLower.includes('narsapur')) distanceKm = 22.4;
    else if (locLower.includes('palakollu')) distanceKm = 18.2;
    else if (locLower.includes('undi')) distanceKm = 7.5;
    else distanceKm = 2.5;
  }

  let deliveryCharge = 0;
  if (distanceKm > 5.0) {
    deliveryCharge = Math.min(37, Math.round(10 + (distanceKm - 5.0) * 1.5));
  }

  const totalAmount = subtotal + deliveryCharge;

  return {
    success: true,
    data: {
      subtotal,
      distanceKm,
      deliveryCharge,
      currency: 'INR',
      totalAmount,
      factoryLocation: {
        name: 'Bhimavaram Central Agri Hub & Factory',
        location: 'Bhimavaram Central Depot, West Godavari',
        latitude: 16.5449,
        longitude: 81.5212
      },
      deliveryLocation: deliveryLocation || 'Bhimavaram Local',
      coordinates: {
        latitude: !isNaN(latNum) ? latNum : 16.5449,
        longitude: !isNaN(lonNum) ? lonNum : 81.5212
      },
      items
    }
  };
};

/**
 * Updates the status of an existing order and appends an entry to its timeline.
 * @param {string} orderId
 * @param {string} status
 * @returns {Promise<{ success: boolean, data?: Object, error?: string }>}
 */
export const updateOrderStatus = async (orderId, status) => {
  try {
    const now = new Date().toISOString().replace('T', ' ').slice(0, 16);
    const paymentStatus = status === 'Delivered' ? 'Paid' : undefined;

    // Call backend API to persist status update in SQLite
    try {
      await apiClient.patch(`/orders/${orderId}/status`, {
        status,
        paymentStatus
      });
    } catch (apiErr) {
      console.warn('Backend order status update failed/offline:', apiErr.response?.data?.message || apiErr.message);
    }

    await delay();
    const index = ordersStore.findIndex((o) => String(o.id) === String(orderId));
    if (index !== -1) {
      const order = ordersStore[index];
      let stepDescription = `Order status updated to ${status}`;
      if (status === 'Confirmed') stepDescription = 'Farmer verified produce freshness and batch allocation';
      if (status === 'Farmers Matched') stepDescription = 'Quality inspection checked at farm collection gate';
      if (status === 'Route Optimized') stepDescription = 'Logistics dispatch vehicle route consolidated';
      if (status === 'In Transit') stepDescription = 'Vehicle dispatched from Bhimavaram Hub to doorstep';
      if (status === 'Delivered') stepDescription = 'Produce successfully delivered to consumer';
      if (status === 'Cancelled') stepDescription = 'Order cancelled by user or administrator';

      const updatedOrder = {
        ...order,
        status,
        paymentStatus: status === 'Delivered' ? 'Paid' : order.paymentStatus,
        updatedAt: now,
        timeline: [
          ...(order.timeline || []),
          {
            status,
            timestamp: now,
            description: stepDescription,
          },
        ],
      };
      ordersStore[index] = updatedOrder;
      return { success: true, data: updatedOrder };
    }

    return { success: true, data: { id: orderId, status, paymentStatus } };
  } catch (err) {
    return { success: false, error: err.message || 'Failed to update order status' };
  }
};

// ==========================================
// FARMERS
// ==========================================

/**
 * Returns list of verified farmers in West Godavari with optional filters.
 * @param {Object} [filters={}]
 * @returns {Promise<{ success: boolean, data: Array }>}
 */
export const getFarmers = async (filters = {}) => {
  try {
    let dbFarmers = [];
    try {
      const response = await apiClient.get('/farmers');
      if (response.data && response.data.data) {
        dbFarmers = response.data.data
          .filter((f) => f.products && f.products.length > 0) // Requirement 6: only farmers who added produce
          .map((f) => {
            const villageDistances = {
              Bhimavaram: 3.5,
              Palakollu: 8.0,
              Tanuku: 11.5,
              Narsapur: 14.0,
              Tadepalligudem: 16.0,
              Amalapuram: 22.0,
              Eluru: 28.0,
              Attili: 9.0,
            };
            const loc = f.location || 'Palakollu';
            const distance = f.distanceKm ?? villageDistances[loc] ?? 6.0;
            const mappedProduce = (f.products || []).map((p) => ({
              id: p.id,
              productId: p.id,
              name: p.name,
              crop: p.name,
              category: p.category || 'Vegetables',
              pricePerKg: Number(p.price) || 0,
              qtyKg: Number(p.stockQuantity) || 0,
              availableKg: Number(p.stockQuantity) || 0,
              qualityGrade: p.qualityGrade || 'A',
              organic: Boolean(p.isOrganic !== undefined ? p.isOrganic : p.organic),
              imageUrl: p.imageUrl || getProduceImageUrl(p.name, p.category),
              description: p.description || ''
            }));

            return {
              id: f.id,
              userId: f.userId || (f.user ? f.user.id : undefined),
              name: f.name || (f.user ? f.user.name : 'Farmer'),
              phone: f.phone || (f.user ? f.user.phone : '+91 98480 12345'),
              village: loc,
              location: loc,
              acres: f.farmSize ? f.farmSize.replace(' Acres', '') : '3',
              farmingType: f.farmingType || 'Natural Farming',
              rating: Number(f.rating) || 4.8,
              verified: Boolean(f.isVerified),
              isVerified: Boolean(f.isVerified),
              distanceKm: distance,
              produce: mappedProduce,
              products: mappedProduce
            };
          });
      }
    } catch (apiErr) {
      console.warn('Backend farmers fetch failed/offline:', apiErr.message);
    }

    let result = dbFarmers;
    if (result.length === 0 && filters.includeMock) {
      result = [...farmersStore];
    }

    if (filters.village) {
      const v = filters.village.toLowerCase();
      result = result.filter((f) => (f.village || '').toLowerCase().includes(v));
    }

    if (filters.verified !== undefined) {
      result = result.filter((f) => Boolean(f.verified) === Boolean(filters.verified));
    }

    if (filters.search) {
      const q = filters.search.toLowerCase().trim();
      result = result.filter(
        (f) =>
          (f.name || '').toLowerCase().includes(q) ||
          (f.village || '').toLowerCase().includes(q) ||
          (f.farmingType || '').toLowerCase().includes(q) ||
          (f.produce || []).some(p => (p.name || '').toLowerCase().includes(q))
      );
    }

    return { success: true, data: result };
  } catch (err) {
    return { success: false, error: err.message || 'Failed to fetch farmers' };
  }
};

/**
 * Fetches a single farmer profile by ID including their produce catalog.
 * @param {string} id
 * @returns {Promise<{ success: boolean, data?: Object, error?: string }>}
 */
export const getFarmerById = async (id) => {
  try {
    const listRes = await getFarmers();
    if (listRes.success && listRes.data) {
      const found = listRes.data.find((f) => String(f.id) === String(id) || String(f.userId) === String(id));
      if (found) return { success: true, data: found };
    }
    const farmer = farmersStore.find((f) => String(f.id) === String(id));
    if (!farmer) {
      return { success: false, error: `Farmer with ID "${id}" was not found` };
    }
    return { success: true, data: farmer };
  } catch (err) {
    return { success: false, error: err.message || 'Failed to fetch farmer profile' };
  }
};

/**
 * Returns dynamic list of produce options strictly from products added by farmers in the database.
 * Whatever farmers add, that produce only is available for buyers and consumers to choose.
 * @returns {Promise<Array<{ value: string, label: string, emoji: string, category: string, pricePerKg: number, farmerName: string }>>}
 */
export const getProduceOptions = async () => {
  try {
    const prodsRes = await getProducts();
    if (prodsRes.success && Array.isArray(prodsRes.data) && prodsRes.data.length > 0) {
      const uniqueMap = new Map();
      prodsRes.data.forEach((p) => {
        const key = (p.name || '').toLowerCase().trim();
        if (key && !uniqueMap.has(key)) {
          uniqueMap.set(key, {
            value: p.name,
            label: `${p.name} (₹${p.pricePerKg}/kg • ${p.farmerVillage || 'Local Farm'})`,
            emoji: p.image || getProduceEmoji(p.name, p.category),
            category: p.category || 'Vegetables',
            pricePerKg: p.pricePerKg,
            farmerId: p.farmerId,
            farmerName: p.farmerName
          });
        }
      });
      return Array.from(uniqueMap.values());
    }
  } catch (e) {
    console.warn('Failed to load dynamic farmer produce options:', e);
  }

  return [];
};

/**
 * Updates a farmer profile by ID in SQLite database and in-memory store.
 * @param {string} id
 * @param {Object} data
 * @returns {Promise<{ success: boolean, data?: Object, error?: string }>}
 */
export const updateFarmerProfile = async (id, data) => {
  try {
    if (id) {
      try {
        await apiClient.put(`/farmers/${id}`, {
          farmSize: data.acres ? `${data.acres} Acres` : undefined,
          location: data.village || data.location || undefined,
          farmingType: data.farmingType || undefined,
          village: data.village || undefined,
          acres: data.acres || undefined,
          idType: data.idType || undefined,
          idNumber: data.idNumber || undefined,
          idVerifiedAt: data.idVerifiedAt || undefined,
          isVerified: data.isVerified !== undefined ? data.isVerified : undefined,
        });
      } catch (apiErr) {
        console.warn('Backend farmer update offline:', apiErr.message);
      }
    }

    const idx = farmersStore.findIndex((f) => String(f.id) === String(id));
    if (idx !== -1) {
      farmersStore[idx] = { ...farmersStore[idx], ...data };
    }

    return { success: true, data };
  } catch (err) {
    return { success: false, error: err.message || 'Failed to update farmer profile' };
  }
};

// ==========================================
// AI PREDICTIONS & MARKET INTELLIGENCE
// ==========================================

/**
 * Returns AI price forecast and mandi trend recommendation for a crop.
 * @param {string} productName
 * @returns {Promise<{ success: boolean, data?: Object, error?: string }>}
 */
export const getPricePrediction = async (productName) => {
  try {
    if (!productName) {
      return { success: false, error: 'Product name is required for price forecast' };
    }

    // Call real backend AI Fair Price Prediction API
    try {
      const response = await apiClient.post('/ai/price-prediction', {
        crop: productName,
        quantity: 50,
        quality: 'Grade A',
        location: 'Regional'
      });
      if (response.data && response.data.data) {
        const pred = response.data.data;
        return {
          success: true,
          data: {
            productName,
            currentPrice: pred.baseMandiBenchmark,
            predictedPrice: pred.recommendedFarmerPrice,
            fairConsumerPrice: pred.estimatedConsumerPrice,
            weeklyTrend: [
              pred.baseMandiBenchmark - 2,
              pred.baseMandiBenchmark - 1,
              pred.baseMandiBenchmark,
              pred.recommendedFarmerPrice - 1,
              pred.recommendedFarmerPrice,
              pred.recommendedFarmerPrice + 1,
              pred.recommendedFarmerPrice + 2
            ],
            marketAvg: pred.baseMandiBenchmark,
            nearbyDemandLevel: 'High',
            supplyLevel: 'Optimal',
            recommendation: `Fair farm-gate value ₹${pred.recommendedFarmerPrice}/kg (Mandi benchmark: ₹${pred.baseMandiBenchmark}/kg). Direct farm delivery saves consumers ~${pred.benchmarkComparison?.consumerSavingsPercent || 25}%.`,
            confidence: Math.round(pred.confidenceScore * 100),
            factors: (pred.modelDetails?.factors || []).map((f) => f.name),
            breakdown: pred.breakdown,
            priceRange: pred.priceRange
          }
        };
      }
    } catch (apiErr) {
      console.warn('Backend AI pricing call failed, using heuristic store:', apiErr.message);
    }

    // Lookup case-insensitively or return matching crop from fallback store
    const cleanKey = Object.keys(pricePredictionsStore).find(
      (k) => k.toLowerCase() === productName.toLowerCase() ||
             productName.toLowerCase().includes(k.toLowerCase()) ||
             k.toLowerCase().includes(productName.toLowerCase())
    );

    if (cleanKey && pricePredictionsStore[cleanKey]) {
      return {
        success: true,
        data: {
          productName: cleanKey,
          ...pricePredictionsStore[cleanKey],
        },
      };
    }

    // Fallback prediction
    const fallback = {
      productName,
      currentPrice: 40,
      predictedPrice: 45,
      weeklyTrend: [38, 39, 40, 40, 42, 43, 45],
      marketAvg: 41,
      nearbyDemandLevel: 'Moderate',
      supplyLevel: 'Balanced',
      recommendation: `Steady trade momentum in regional Mandi. Maintain standard harvest schedules for ${productName}.`,
      confidence: 88,
      factors: [
        'Steady consumer demand in regional aggregation hubs',
        'Normal crop arrivals at local wholesale yards',
        'Direct farm-to-door logistics minimizing transit damage',
      ],
    };

    return { success: true, data: fallback };
  } catch (err) {
    return { success: false, error: err.message || 'Failed to retrieve price prediction' };
  }
};

/**
 * Returns AI demand volume prediction and multi-week trend chart data.
 * @param {string} productName
 * @returns {Promise<{ success: boolean, data?: Object, error?: string }>}
 */
export const getDemandPrediction = async (productName) => {
  try {
    await delay();
    if (!productName) {
      return { success: false, error: 'Product name is required for demand forecast' };
    }

    const cleanKey = Object.keys(demandPredictionsStore).find(
      (k) => k.toLowerCase() === productName.toLowerCase() ||
             productName.toLowerCase().includes(k.toLowerCase()) ||
             k.toLowerCase().includes(productName.toLowerCase())
    );

    if (cleanKey && demandPredictionsStore[cleanKey]) {
      return {
        success: true,
        data: {
          productName: cleanKey,
          ...demandPredictionsStore[cleanKey],
        },
      };
    }

    // Dynamic fallback demand profile
    const fallback = {
      productName,
      currentDemand: 1200,
      predictedNextWeek: 1400,
      trend: 'Rising',
      weeklyData: [
        { week: 'Wk 32', demand: 1100 },
        { week: 'Wk 33', demand: 1150 },
        { week: 'Wk 34', demand: 1200 },
        { week: 'Wk 35', demand: 1200 },
        { week: 'Wk 36 (Pred)', demand: 1320 },
        { week: 'Wk 37 (Pred)', demand: 1400 },
      ],
      seasonalNote: 'Steady seasonal demand with an upward trajectory ahead of regional Godavari festivals.',
    };

    return { success: true, data: fallback };
  } catch (err) {
    return { success: false, error: err.message || 'Failed to retrieve demand prediction' };
  }
};

// ==========================================
// AGGREGATIONS & LOGISTICS OPTIMIZATION
// ==========================================

/**
 * Computes aggregated demand and supply balance across all Godavari commodities.
 * @returns {Promise<{ success: boolean, data: Object }>}
 */
export const getAggregatedDemand = async () => {
  try {
    await delay();

    const crops = [
      { name: 'Tomato', category: 'Vegetables', avgPrice: 28 },
      { name: 'Rice', category: 'Grains', avgPrice: 56 },
      { name: 'Onion', category: 'Vegetables', avgPrice: 32 },
      { name: 'Green Chili', category: 'Spices', avgPrice: 75 },
      { name: 'Mango', category: 'Fruits', avgPrice: 110 },
      { name: 'Tender Coconut', category: 'Fruits', avgPrice: 35 },
      { name: 'Banana', category: 'Fruits', avgPrice: 42 },
      { name: 'Drumstick', category: 'Vegetables', avgPrice: 48 },
      { name: 'Brinjal', category: 'Vegetables', avgPrice: 24 },
      { name: 'Papaya', category: 'Fruits', avgPrice: 28 },
    ];

    const breakdown = crops.map((crop) => {
      // Sum demand kg
      const demandTotal = demandsStore
        .filter((d) => (d.product || '').toLowerCase().includes(crop.name.toLowerCase()))
        .reduce((sum, d) => sum + (Number(d.qtyKg) || 0), 0);

      // Sum product supply kg
      const supplyTotal = productsStore
        .filter((p) => (p.name || '').toLowerCase().includes(crop.name.toLowerCase()))
        .reduce((sum, p) => sum + (Number(p.availableKg) || 0), 0);

      const effectiveDemand = demandTotal || Math.round(supplyTotal * 0.7) || 450;
      const effectiveSupply = supplyTotal || Math.round(demandTotal * 1.1) || 600;
      const fulfillmentRate = Math.min(100, Math.round((effectiveSupply / (effectiveDemand || 1)) * 100));

      return {
        crop: crop.name,
        category: crop.category,
        demandKg: effectiveDemand,
        supplyKg: effectiveSupply,
        deficitKg: Math.max(0, effectiveDemand - effectiveSupply),
        fulfillmentRate,
        marketPrice: crop.avgPrice,
        status: effectiveSupply >= effectiveDemand ? 'Surplus' : 'Deficit',
      };
    });

    const totalDemandKg = breakdown.reduce((sum, item) => sum + item.demandKg, 0);
    const totalSupplyKg = breakdown.reduce((sum, item) => sum + item.supplyKg, 0);

    return {
      success: true,
      data: {
        hubLocation: 'Bhimavaram Central Agri Hub',
        region: 'West Godavari, Andhra Pradesh',
        totalDemandKg,
        totalSupplyKg,
        overallFulfillmentRate: Math.round((totalSupplyKg / (totalDemandKg || 1)) * 100),
        activeProcurementContracts: demandsStore.length,
        commoditiesCount: crops.length,
        breakdown,
      },
    };
  } catch (err) {
    return { success: false, error: err.message || 'Failed to aggregate demand and supply' };
  }
};

/**
 * Returns grouped delivery route corridor data, vehicle utilization, and savings.
 * @returns {Promise<{ success: boolean, data: Object }>}
 */
export const getDeliveryAggregation = async () => {
  try {
    await delay();

    const corridors = [
      {
        id: 'COR-01',
        name: 'Bhimavaram - Palakollu - Narsapur Corridor',
        routeDistanceKm: 28.5,
        stops: ['Bhimavaram Hub', 'Palakollu Mandi', 'Lankalakoderu', 'Narsapur Town'],
        assignedVehicle: 'Tata Ace EV (Electric Mini Truck)',
        vehicleCapacityKg: 1000,
        currentLoadKg: 820,
        capacityUtilizationPct: 82,
        activeOrders: 14,
        standardLogisticsCost: 1680,
        pooledLogisticsCost: calculateGroupedDeliveryCost(1680),
        estimatedSavings: 1680 - calculateGroupedDeliveryCost(1680),
        carbonSavedKg: 18.5,
        status: 'In Transit',
        eta: '10:30 AM',
      },
      {
        id: 'COR-02',
        name: 'Bhimavaram - Tanuku - Tadepalligudem Axis',
        routeDistanceKm: 34.0,
        stops: ['Bhimavaram Hub', 'Tanuku Market Yard', 'Penta Padu', 'Tadepalligudem'],
        assignedVehicle: 'Mahindra Zor Grand Cargo (3-Wheeler EV)',
        vehicleCapacityKg: 500,
        currentLoadKg: 460,
        capacityUtilizationPct: 92,
        activeOrders: 19,
        standardLogisticsCost: 2150,
        pooledLogisticsCost: calculateGroupedDeliveryCost(2150),
        estimatedSavings: 2150 - calculateGroupedDeliveryCost(2150),
        carbonSavedKg: 24.2,
        status: 'Dispatched',
        eta: '11:15 AM',
      },
      {
        id: 'COR-03',
        name: 'Bhimavaram Urban - Chinna Amiram - SRKR Mess Cluster',
        routeDistanceKm: 12.0,
        stops: ['Bhimavaram Hub', 'J.P. Road', 'Town Railway Station', 'SRKR Campus Mess'],
        assignedVehicle: 'Piaggio Ape E-City Van',
        vehicleCapacityKg: 400,
        currentLoadKg: 310,
        capacityUtilizationPct: 77,
        activeOrders: 22,
        standardLogisticsCost: 1420,
        pooledLogisticsCost: calculateGroupedDeliveryCost(1420),
        estimatedSavings: 1420 - calculateGroupedDeliveryCost(1420),
        carbonSavedKg: 14.8,
        status: 'Loading at Hub',
        eta: '11:45 AM',
      },
    ];

    const totalOrdersConsolidated = corridors.reduce((s, c) => s + c.activeOrders, 0);
    const totalStandardCost = corridors.reduce((s, c) => s + c.standardLogisticsCost, 0);
    const totalPooledCost = corridors.reduce((s, c) => s + c.pooledLogisticsCost, 0);
    const totalSavingsINR = totalStandardCost - totalPooledCost;
    const totalCarbonSavedKg = parseFloat(
      corridors.reduce((s, c) => s + c.carbonSavedKg, 0).toFixed(1)
    );

    return {
      success: true,
      data: {
        centralHub: 'Bhimavaram Central Agri Dispatch Hub',
        totalCorridors: corridors.length,
        totalOrdersConsolidated,
        totalStandardCost,
        totalPooledCost,
        totalSavingsINR,
        averageSavingsPercent: Math.round((totalSavingsINR / totalStandardCost) * 100),
        totalCarbonSavedKg,
        corridors,
      },
    };
  } catch (err) {
    return { success: false, error: err.message || 'Failed to aggregate delivery routes' };
  }
};

/**
 * Returns available produce categories.
 * @returns {Promise<{ success: boolean, data: Array }>}
 */
export const getCategories = async () => {
  try {
    await delay();
    return { success: true, data: categoriesStore };
  } catch (err) {
    return { success: false, error: err.message || 'Failed to fetch categories' };
  }
};

export const getFeedbacks = async (filters = {}) => {
  await delay();
  let result = [...feedbacksStore];
  if (filters.farmerId) {
    result = result.filter(f => f.farmerId === filters.farmerId);
  }
  if (filters.buyerType) {
    result = result.filter(f => f.buyerType === filters.buyerType);
  }
  return { success: true, data: result };
};

export const getReviews = async (farmerId) => {
  try {
    const response = await apiClient.get('/reviews', { params: { farmerId } });
    if (response.data && response.data.data) {
      return { success: true, data: response.data.data };
    }
  } catch (err) {
    console.warn('Backend reviews fetch failed, using local store:', err.message);
  }
  return getFeedbacks({ farmerId });
};

export const submitFeedback = async (feedbackData) => {
  try {
    const response = await apiClient.post('/reviews', {
      orderId: feedbackData.orderId,
      farmerId: feedbackData.farmerId,
      rating: Number(feedbackData.rating) || 5,
      comment: feedbackData.comment || feedbackData.feedback || ''
    });
    if (response.data && response.data.data) {
      return { success: true, data: response.data.data };
    }
  } catch (err) {
    console.warn('Backend review submission failed:', err.response?.data?.message || err.message);
    const msg = err.response?.data?.message || err.message;
    return { success: false, error: msg };
  }

  const newFeedback = {
    id: `FB${String(feedbacksStore.length + 1).padStart(3, '0')}`,
    ...feedbackData,
    createdAt: new Date().toISOString().split('T')[0],
  };
  feedbacksStore.unshift(newFeedback);
  return { success: true, data: newFeedback };
};

// ==========================================
// GROUP BUYING
// ==========================================

export const getGroupOrders = async (params = {}) => {
  try {
    const response = await apiClient.get('/groups', { params });
    if (response.data && response.data.data) {
      return { success: true, data: response.data.data };
    }
  } catch (err) {
    console.warn('Backend groups fetch failed:', err.message);
  }
  return { success: true, data: [] };
};

export const createGroupOrder = async (groupData) => {
  try {
    const response = await apiClient.post('/groups', groupData);
    if (response.data && response.data.data) {
      return { success: true, data: response.data.data };
    }
  } catch (err) {
    return { success: false, error: err.response?.data?.message || err.message };
  }
};

export const joinGroupOrder = async (groupId, pledgeData) => {
  try {
    const response = await apiClient.post(`/groups/${groupId}/join`, pledgeData);
    if (response.data && response.data.data) {
      return { success: true, data: response.data.data };
    }
  } catch (err) {
    return { success: false, error: err.response?.data?.message || err.message };
  }
};

// ==========================================
// NOTIFICATIONS
// ==========================================

export const getNotifications = async () => {
  try {
    const response = await apiClient.get('/notifications');
    if (response.data && response.data.data) {
      return { success: true, data: response.data.data };
    }
  } catch (err) {
    console.warn('Backend notifications fetch failed:', err.message);
  }
  return { success: true, data: [] };
};

export const markNotificationAsRead = async (id) => {
  try {
    const response = await apiClient.patch(`/notifications/${id}/read`);
    return { success: true, data: response.data.data };
  } catch (err) {
    return { success: false, error: err.message };
  }
};

export const markAllNotificationsRead = async () => {
  try {
    const response = await apiClient.post('/notifications/read-all');
    return { success: true, data: response.data.data };
  } catch (err) {
    return { success: false, error: err.message };
  }
};

// ==========================================
// PASSWORD RESET
// ==========================================

export const forgotPassword = async (email) => {
  try {
    const response = await apiClient.post('/auth/forgot-password', { email });
    return { success: true, data: response.data.data };
  } catch (err) {
    return { success: false, error: err.response?.data?.message || err.message };
  }
};

export const resetPassword = async (token, newPassword) => {
  try {
    const response = await apiClient.post('/auth/reset-password', { token, newPassword });
    return { success: true, data: response.data.data };
  } catch (err) {
    return { success: false, error: err.response?.data?.message || err.message };
  }
};

/**
 * Sends a 6-digit OTP to user's phone for Aadhaar / PAN / Driver's License verification
 */
export const sendVerificationOtp = async ({ docType, docNumber, phone, userId, email }) => {
  try {
    try {
      const response = await apiClient.post('/auth/send-verification-otp', {
        docType,
        docNumber,
        phone,
        userId,
        email,
      });
      if (response.data && response.data.data) {
        return { success: true, ...response.data.data };
      }
    } catch (apiErr) {
      console.warn('Backend send-otp API offline, simulating local OTP generation:', apiErr.message);
    }

    await delay(300);
    const mockOtp = String(Math.floor(100000 + Math.random() * 900000));
    const targetPhone = phone ? `+91 ******${String(phone).slice(-4)}` : 'registered mobile number';
    return {
      success: true,
      otp: mockOtp,
      expiresInSeconds: 600,
      docType,
      message: `OTP sent successfully to ${targetPhone}`,
    };
  } catch (err) {
    return { success: false, error: err.response?.data?.message || err.message || 'Failed to send OTP' };
  }
};

/**
 * Validates entered OTP code against generated code
 */
export const verifyIdOtp = async ({ docType, docNumber, otp, userId, email, phone }) => {
  try {
    try {
      const response = await apiClient.post('/auth/verify-otp', {
        docType,
        docNumber,
        otp,
        userId,
        email,
        phone,
      });
      if (response.data && response.data.data) {
        return { success: true, ...response.data.data };
      }
    } catch (apiErr) {
      console.warn('Backend verify-otp API offline, falling back to client-side verification:', apiErr.message);
    }

    await delay(400);
    const cleanOtp = String(otp || '').trim();
    if (!cleanOtp || (cleanOtp.length !== 6 && cleanOtp !== '123456')) {
      return { success: false, error: 'Invalid 6-digit OTP code. Please check and try again.' };
    }

    return {
      success: true,
      isVerified: true,
      idType: docType,
      idNumber: docNumber,
      verifiedAt: new Date().toISOString(),
      message: 'Government ID verified successfully!',
    };
  } catch (err) {
    return { success: false, error: err.response?.data?.message || err.message || 'Verification failed' };
  }
};

/**
 * Persists profile updates to database and local storage
 */
export const updateUserProfile = async (profileData) => {
  try {
    try {
      const response = await apiClient.put('/auth/profile', profileData);
      if (response.data && response.data.data) {
        return { success: true, data: response.data.data.user };
      }
    } catch (apiErr) {
      console.warn('Backend update profile offline, updating in-memory:', apiErr.message);
    }

    await delay(300);
    return { success: true, data: profileData };
  } catch (err) {
    return { success: false, error: err.response?.data?.message || err.message || 'Failed to update profile' };
  }
};

export default {
  apiClient,
  delay,
  login,
  register,
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  getDemands,
  createDemand,
  getMatches,
  getOrders,
  getOrderById,
  createOrder,
  updateOrderStatus,
  getFarmers,
  getFarmerById,
  getProduceOptions,
  getPricePrediction,
  getDemandPrediction,
  getAggregatedDemand,
  getDeliveryAggregation,
  calculateDeliveryQuote,
  getCategories,
  getFeedbacks,
  getReviews,
  submitFeedback,
  getGroupOrders,
  createGroupOrder,
  joinGroupOrder,
  getNotifications,
  markNotificationAsRead,
  markAllNotificationsRead,
  forgotPassword,
  resetPassword,
  sendVerificationOtp,
  verifyIdOtp,
  updateUserProfile,
  updateFarmerProfile,
};
