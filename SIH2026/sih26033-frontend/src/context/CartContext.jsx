import { createContext, useContext, useState, useEffect } from 'react';

const CartContext = createContext(null);

const CART_STORAGE_KEY = 'farmdirect_cart';

export function CartProvider({ children }) {
  const [items, setItems] = useState([]);

  // Load cart from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem(CART_STORAGE_KEY);
      if (stored) {
        setItems(JSON.parse(stored));
      }
    } catch (err) {
      console.error('Failed to load cart:', err);
    }
  }, []);

  // Persist cart to localStorage
  useEffect(() => {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
  }, [items]);

  const addItem = (product, qtyKg) => {
    setItems(prev => {
      const existing = prev.find(item => item.productId === product.id);
      const safeQty = Number(qtyKg) || 1;
      const safePrice = Number(product.pricePerKg) || Number(product.price) || 0;
      const safeDist = product.distanceKm !== undefined && !isNaN(Number(product.distanceKm))
        ? Number(product.distanceKm)
        : 3.5;

      if (existing) {
        return prev.map(item =>
          item.productId === product.id
            ? { ...item, qtyKg: item.qtyKg + safeQty }
            : item
        );
      }
      return [...prev, {
        productId: product.id,
        productName: product.name,
        pricePerKg: safePrice,
        qtyKg: safeQty,
        farmerId: product.farmerId || 'F001',
        farmerName: product.farmerName || 'Local Farmer',
        farmerVillage: product.farmerVillage || 'Bhimavaram',
        distanceKm: safeDist,
        image: product.image,
        imageUrl: product.imageUrl,
      }];
    });
  };

  const updateItemQty = (productId, qtyKg) => {
    const safeQty = Number(qtyKg) || 0;
    if (safeQty <= 0) {
      removeItem(productId);
      return;
    }
    setItems(prev =>
      prev.map(item =>
        item.productId === productId ? { ...item, qtyKg: safeQty } : item
      )
    );
  };

  const removeItem = (productId) => {
    setItems(prev => prev.filter(item => item.productId !== productId));
  };

  const clearCart = () => {
    setItems([]);
  };

  const itemCount = items.length;
  const totalWeight = items.reduce((sum, item) => sum + (Number(item.qtyKg) || 0), 0);
  const subtotal = items.reduce((sum, item) => {
    const p = Number(item.pricePerKg) || 0;
    const q = Number(item.qtyKg) || 0;
    return sum + (p * q);
  }, 0);

  // Helper for delivery charge: <= 5km is ₹0, > 5km is progressive, capped at ₹37
  const computeDeliveryCharge = (dist) => {
    const d = Math.max(0, Number(dist) || 3.5);
    if (d <= 5.0) return 0;
    return Math.min(37, Math.round(10 + (d - 5.0) * 1.5));
  };

  // Group items by farmer for delivery cost calculation
  const farmerGroups = items.reduce((groups, item) => {
    const key = item.farmerId || 'F001';
    if (!groups[key]) {
      groups[key] = {
        farmerId: key,
        farmerName: item.farmerName || 'Farmer',
        farmerVillage: item.farmerVillage || 'Bhimavaram',
        distanceKm: Number(item.distanceKm) || 3.5,
        items: [],
        totalKg: 0,
      };
    }
    groups[key].items.push(item);
    groups[key].totalKg += (Number(item.qtyKg) || 0);
    return groups;
  }, {});

  // Grouped delivery cost based on maximum route distance to farmers, <=5km is ₹0, max ₹37
  const maxDistanceKm = items.length > 0
    ? Math.max(...items.map((i) => Number(i.distanceKm) || 3.5))
    : 0;

  const groupedDeliveryCost = items.length > 0 ? computeDeliveryCharge(maxDistanceKm) : 0;

  const individualDeliveryCost = items.reduce((sum, item) => {
    const dist = Number(item.distanceKm) || 3.5;
    return sum + computeDeliveryCharge(dist);
  }, 0);

  const deliverySavings = Math.max(0, individualDeliveryCost - groupedDeliveryCost);

  const value = {
    items,
    itemCount,
    totalWeight,
    subtotal,
    farmerGroups: Object.values(farmerGroups),
    individualDeliveryCost,
    groupedDeliveryCost,
    deliverySavings,
    addItem,
    updateItemQty,
    removeItem,
    clearCart,
  };

  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}

export default CartContext;
