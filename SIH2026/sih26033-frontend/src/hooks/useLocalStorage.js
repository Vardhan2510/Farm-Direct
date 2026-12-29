import { useState, useEffect, useCallback } from 'react';

/**
 * Custom React hook for syncing state with window.localStorage.
 * Safe for SSR environments with robust JSON serialization/deserialization.
 * 
 * @template T
 * @param {string} key - localStorage key
 * @param {T|(() => T)} initialValue - Initial fallback value or lazy initializer
 * @returns {[T, (value: T | ((val: T) => T)) => void]} Tuple of [storedValue, setValue]
 */
export function useLocalStorage(key, initialValue) {
  // Read from localStorage on mount or fallback to initialValue
  const [storedValue, setStoredValue] = useState(() => {
    if (typeof window === 'undefined') {
      return typeof initialValue === 'function' ? initialValue() : initialValue;
    }
    try {
      const item = window.localStorage.getItem(key);
      if (item !== null) {
        return JSON.parse(item);
      }
    } catch (error) {
      console.warn(`[useLocalStorage] Error reading key "${key}":`, error);
    }
    return typeof initialValue === 'function' ? initialValue() : initialValue;
  });

  // Setter function that accepts either direct value or functional updater
  const setValue = useCallback((value) => {
    try {
      setStoredValue((prev) => {
        const valueToStore = typeof value === 'function' ? value(prev) : value;
        if (typeof window !== 'undefined') {
          if (valueToStore === undefined) {
            window.localStorage.removeItem(key);
          } else {
            window.localStorage.setItem(key, JSON.stringify(valueToStore));
          }
        }
        return valueToStore;
      });
    } catch (error) {
      console.warn(`[useLocalStorage] Error setting key "${key}":`, error);
    }
  }, [key]);

  // Sync state if another tab or window modifies the same localStorage key
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const handleStorageChange = (event) => {
      if (event.key === key && event.storageArea === window.localStorage) {
        try {
          if (event.newValue === null) {
            setStoredValue(typeof initialValue === 'function' ? initialValue() : initialValue);
          } else {
            setStoredValue(JSON.parse(event.newValue));
          }
        } catch (error) {
          console.warn(`[useLocalStorage] Error parsing storage event for key "${key}":`, error);
        }
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => {
      window.removeEventListener('storage', handleStorageChange);
    };
  }, [key, initialValue]);

  return [storedValue, setValue];
}

export default useLocalStorage;
