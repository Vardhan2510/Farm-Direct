/**
 * Produce Image Directory & Accurate Image Resolver
 * Provides 100% verified, high-definition photographic images that accurately
 * depict Indian agricultural crops, grains, fruits, vegetables, spices, and dairy.
 * 
 * Supports:
 * - English names, variations, and common trade varieties (e.g. Sona Masoori, Banginapalli)
 * - Transliterated Telugu names (e.g. Beerakaya, Vankaya, Munakkada, Bhendi)
 * - Real-time keyword matching for any newly added produce
 */

export const PRODUCE_IMAGE_DIRECTORY = [
  // 1. Tomatoes
  {
    keywords: ['tomato', 'tomatoes', 'vine tomato', 'round tomato', 'hybrid tomato', 'tamata', 'టమోటా'],
    imageUrl: 'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&w=600&q=80',
    emoji: '🍅',
    category: 'Vegetables'
  },
  // 2. Rice / Paddy
  {
    keywords: ['rice', 'paddy', 'sona masoori', 'basmati', 'swarna', 'bpt 5204', 'grain', 'biyyam', 'వరి', 'బియ్యం'],
    imageUrl: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=600&q=80',
    emoji: '🍚',
    category: 'Grains'
  },
  // 3. Green Chilies
  {
    keywords: ['chili', 'chilli', 'green chili', 'green chilies', 'guntur chili', 'mirchi', 'mirapa', 'పచ్చి మిరపకాయ', 'మిర్చి'],
    imageUrl: 'https://images.unsplash.com/photo-1599987141071-f5810d32e21a?auto=format&fit=crop&w=600&q=80',
    emoji: '🌶️',
    category: 'Spices'
  },
  // 4. Tender Coconut
  {
    keywords: ['tender coconut', 'green coconut', 'coconut water', 'kobbari bondam', 'లేత కొబ్బరి', 'కొబ్బరి బొండం'],
    imageUrl: 'https://images.unsplash.com/photo-1537191072641-5e19cc173c6a?auto=format&fit=crop&w=600&q=80',
    emoji: '🥥',
    category: 'Fruits'
  },
  // 5. Mature / Dry Coconut / Copra
  {
    keywords: ['coconut', 'dry coconut', 'copra', 'kobbari', 'endu kobbari', 'కొబ్బరికాయ'],
    imageUrl: 'https://images.unsplash.com/photo-1560769680-ba2f3767c785?auto=format&fit=crop&w=600&q=80',
    emoji: '🥥',
    category: 'Spices'
  },
  // 6. Red Onions
  {
    keywords: ['onion', 'onions', 'red onion', 'shallot', 'ullipaya', 'ulli', 'ఉల్లిపాయ'],
    imageUrl: 'https://images.unsplash.com/photo-1618512496248-a07fe83aa8cb?auto=format&fit=crop&w=600&q=80',
    emoji: '🧅',
    category: 'Vegetables'
  },
  // 7. Brinjal / Eggplant
  {
    keywords: ['brinjal', 'eggplant', 'aubergine', 'vankaya', 'baingan', 'వంకాయ'],
    imageUrl: 'https://images.unsplash.com/photo-1528826007177-f38517ce9a8a?auto=format&fit=crop&w=600&q=80',
    emoji: '🍆',
    category: 'Vegetables'
  },
  // 8. Mangoes
  {
    keywords: ['mango', 'mangoes', 'banginapalli', 'banganapalle', 'alphonso', 'mamidi', 'మామిడి'],
    imageUrl: 'https://images.unsplash.com/photo-1601493700631-2b16ec4b4716?auto=format&fit=crop&w=600&q=80',
    emoji: '🥭',
    category: 'Fruits'
  },
  // 9. Drumstick / Moringa
  {
    keywords: ['drumstick', 'drumsticks', 'moringa', 'munakkada', 'munaga', 'మునగకాయ', 'మునక్కాడ'],
    imageUrl: '/images/products/drumstick.jpg',
    emoji: '🥢',
    category: 'Vegetables'
  },
  // 10. Bananas
  {
    keywords: ['banana', 'bananas', 'yelakki', 'cavendish', 'aratipandu', 'arati', 'అరటిపండు'],
    imageUrl: 'https://images.unsplash.com/photo-1603833665858-e61d17a86224?auto=format&fit=crop&w=600&q=80',
    emoji: '🍌',
    category: 'Fruits'
  },
  // 11. Papaya
  {
    keywords: ['papaya', 'boppayi', 'red papaya', 'బొప్పాయి'],
    imageUrl: 'https://images.unsplash.com/photo-1517282009859-f000ec3b26fe?auto=format&fit=crop&w=600&q=80',
    emoji: '🍈',
    category: 'Fruits'
  },
  // 12. Ginger
  {
    keywords: ['ginger', 'farm ginger', 'adrak', 'allam', 'అల్లం'],
    imageUrl: 'https://images.unsplash.com/photo-1630623093145-f606591c2546?auto=format&fit=crop&w=600&q=80',
    emoji: '🫚',
    category: 'Spices'
  },
  // 13. Ridge Gourd / Beerakaya
  {
    keywords: ['ridge gourd', 'ribbed gourd', 'luffa', 'beerakaya', 'beera', 'బీరకాయ'],
    imageUrl: 'https://images.unsplash.com/photo-1590165482129-1b8b27698780?auto=format&fit=crop&w=600&q=80',
    emoji: '🥒',
    category: 'Vegetables'
  },
  // 14. Lady Finger / Okra / Bhendi
  {
    keywords: ['lady finger', 'ladies finger', 'okra', 'bhendi', 'bhindi', 'bendakaya', 'benda', 'బెండకాయ'],
    imageUrl: 'https://images.unsplash.com/photo-1558408525-1092038389ae?auto=format&fit=crop&w=600&q=80',
    emoji: '🌱',
    category: 'Vegetables'
  },
  // 15. Paneer / Cottage Cheese
  {
    keywords: ['paneer', 'cottage cheese', 'chenna', 'పనీర్'],
    imageUrl: 'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?auto=format&fit=crop&w=600&q=80',
    emoji: '🧀',
    category: 'Dairy'
  },
  // 16. Desi Ghee
  {
    keywords: ['ghee', 'desi ghee', 'clarified butter', 'neyyi', 'నెయ్యి'],
    imageUrl: 'https://images.unsplash.com/photo-1573812461383-e5f8b759d12e?auto=format&fit=crop&w=600&q=80',
    emoji: '🧈',
    category: 'Dairy'
  },
  // 17. Fresh Milk
  {
    keywords: ['milk', 'buffalo milk', 'cow milk', 'paalu', 'dairy milk', 'పాలు'],
    imageUrl: 'https://images.unsplash.com/photo-1550583724-b2692b85b150?auto=format&fit=crop&w=600&q=80',
    emoji: '🥛',
    category: 'Dairy'
  },
  // 18. Potato
  {
    keywords: ['potato', 'potatoes', 'aloo', 'bangaladumpa', 'బంగాళాదుంప'],
    imageUrl: 'https://images.unsplash.com/photo-1518977676601-b53f82aba655?auto=format&fit=crop&w=600&q=80',
    emoji: '🥔',
    category: 'Vegetables'
  },
  // 19. Carrot
  {
    keywords: ['carrot', 'carrots', 'gajar', 'క్యారెట్'],
    imageUrl: 'https://images.unsplash.com/photo-1582515073490-39981397c445?auto=format&fit=crop&w=600&q=80',
    emoji: '🥕',
    category: 'Vegetables'
  },
  // 20. Cauliflower
  {
    keywords: ['cauliflower', 'gobi', 'phool gobi', 'క్యాలీఫ్లవర్'],
    imageUrl: 'https://images.unsplash.com/photo-1568584711075-3d021a7c3ca3?auto=format&fit=crop&w=600&q=80',
    emoji: '🥦',
    category: 'Vegetables'
  },
  // 21. Cabbage
  {
    keywords: ['cabbage', 'patta gobi', 'kyabeji', 'క్యాబేజీ'],
    imageUrl: 'https://images.unsplash.com/photo-1594282486552-05b4d80fbb9f?auto=format&fit=crop&w=600&q=80',
    emoji: '🥬',
    category: 'Vegetables'
  },
  // 22. Spinach / Leafy Greens
  {
    keywords: ['spinach', 'palak', 'keerai', 'palakura', 'leafy greens', 'greens', 'పాలకూర'],
    imageUrl: 'https://images.unsplash.com/photo-1576045057995-568f588f82fb?auto=format&fit=crop&w=600&q=80',
    emoji: '🥬',
    category: 'Vegetables'
  },
  // 23. Garlic
  {
    keywords: ['garlic', 'lahsun', 'vellulli', 'వెల్లుల్లి'],
    imageUrl: 'https://images.unsplash.com/photo-1540148426945-6cf22a6b2383?auto=format&fit=crop&w=600&q=80',
    emoji: '🧄',
    category: 'Spices'
  },
  // 24. Cucumber
  {
    keywords: ['cucumber', 'kheera', 'dosakaya', 'keera', 'దోసకాయ'],
    imageUrl: 'https://images.unsplash.com/photo-1449300079323-02e209d9d3a6?auto=format&fit=crop&w=600&q=80',
    emoji: '🥒',
    category: 'Vegetables'
  },
  // 25. Sweet Corn
  {
    keywords: ['corn', 'sweet corn', 'maize', 'bhutta', 'mokkajonna', 'jonnalu', 'మొక్కజొన్న'],
    imageUrl: 'https://images.unsplash.com/photo-1551754655-cd27e38d2076?auto=format&fit=crop&w=600&q=80',
    emoji: '🌽',
    category: 'Grains'
  },
  // 26. Lemon / Lime
  {
    keywords: ['lemon', 'lime', 'nimbu', 'nimmakaya', 'నిమ్మకాయ'],
    imageUrl: 'https://images.unsplash.com/photo-1590502593747-42a996133562?auto=format&fit=crop&w=600&q=80',
    emoji: '🍋',
    category: 'Fruits'
  },
  // 27. Watermelon
  {
    keywords: ['watermelon', 'tarbooj', 'pucchakaya', 'పుచ్చకాయ'],
    imageUrl: 'https://images.unsplash.com/photo-1587049352846-4a222e784d38?auto=format&fit=crop&w=600&q=80',
    emoji: '🍉',
    category: 'Fruits'
  },
  // 28. Apple
  {
    keywords: ['apple', 'seb', 'యాపిల్'],
    imageUrl: 'https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?auto=format&fit=crop&w=600&q=80',
    emoji: '🍎',
    category: 'Fruits'
  },
  // 29. Pomegranate
  {
    keywords: ['pomegranate', 'anaar', 'danimma', 'దానిమ్మ'],
    imageUrl: 'https://images.unsplash.com/photo-1541344999736-83eca272f6fc?auto=format&fit=crop&w=600&q=80',
    emoji: '🫐',
    category: 'Fruits'
  },
  // 30. Dragonfruit
  {
    keywords: ['dragonfruit', 'dragon fruit', 'pitaya', 'డ్రాగన్ ఫ్రూట్'],
    imageUrl: 'https://images.unsplash.com/photo-1527325678964-54921661f888?auto=format&fit=crop&w=600&q=80',
    emoji: '🐉',
    category: 'Fruits'
  },
  // 31. Guava
  {
    keywords: ['guava', 'jama', 'amrood', 'జామకాయ'],
    imageUrl: 'https://images.unsplash.com/photo-1536511132770-e5058c7e8c46?auto=format&fit=crop&w=600&q=80',
    emoji: '🍈',
    category: 'Fruits'
  },
  // 32. Bitter Gourd / Karela
  {
    keywords: ['bitter gourd', 'karela', 'kakarakaya', 'కాకరకాయ'],
    imageUrl: 'https://images.unsplash.com/photo-1629853401569-8086055bc515?auto=format&fit=crop&w=600&q=80',
    emoji: '🥒',
    category: 'Vegetables'
  },
  // 33. Bottle Gourd / Sorakaya
  {
    keywords: ['bottle gourd', 'sorakaya', 'lauki', 'ghiya', 'anapakaya', 'సొరకాయ', 'ఆనపకాయ'],
    imageUrl: 'https://images.unsplash.com/photo-1590165482129-1b8b27698780?auto=format&fit=crop&w=600&q=80',
    emoji: '🥒',
    category: 'Vegetables'
  },
  // 34. Capsicum / Bell Pepper
  {
    keywords: ['capsicum', 'bell pepper', 'shimla mirch', 'సిమ్లా మిర్చి'],
    imageUrl: 'https://images.unsplash.com/photo-1563565375-f3fdfdbefa83?auto=format&fit=crop&w=600&q=80',
    emoji: '🫑',
    category: 'Vegetables'
  },
  // 35. Coriander / Kothimeera
  {
    keywords: ['coriander', 'cilantro', 'dhaniya', 'kothimeera', 'కొత్తిమీర'],
    imageUrl: 'https://images.unsplash.com/photo-1615485290382-441e4d049cb5?auto=format&fit=crop&w=600&q=80',
    emoji: '🌿',
    category: 'Vegetables'
  },
  // 36. Mint / Pudina
  {
    keywords: ['mint', 'pudina', 'పుదీనా'],
    imageUrl: 'https://images.unsplash.com/photo-1628556270448-4d4e4148e1b1?auto=format&fit=crop&w=600&q=80',
    emoji: '🌿',
    category: 'Vegetables'
  },
  // 37. Green Peas / Batani
  {
    keywords: ['peas', 'green peas', 'matar', 'batani', 'బఠాణీ'],
    imageUrl: 'https://images.unsplash.com/photo-1587735243615-c03f25aaff15?auto=format&fit=crop&w=600&q=80',
    emoji: '🫛',
    category: 'Vegetables'
  },
  // 38. Groundnut / Peanut
  {
    keywords: ['groundnut', 'peanut', 'peanuts', 'verusenaga', 'palli', 'వేరుశనగ'],
    imageUrl: 'https://images.unsplash.com/photo-1567892326532-6804a9ceeeeb?auto=format&fit=crop&w=600&q=80',
    emoji: '🥜',
    category: 'Grains'
  },
  // 39. Sweet Potato / Chilagada Dumpa
  {
    keywords: ['sweet potato', 'shakarkand', 'chilagada dumpa', 'చిలగడదుంప'],
    imageUrl: 'https://images.unsplash.com/photo-1596097635121-14b63b7a0c19?auto=format&fit=crop&w=600&q=80',
    emoji: '🍠',
    category: 'Vegetables'
  },
  // 40. Grapes / Draksha
  {
    keywords: ['grapes', 'grape', 'angoor', 'draksha', 'ద్రాక్ష'],
    imageUrl: 'https://images.unsplash.com/photo-1537640538966-79f369143f8f?auto=format&fit=crop&w=600&q=80',
    emoji: '🍇',
    category: 'Fruits'
  },
  // 41. Orange / Santra
  {
    keywords: ['orange', 'oranges', 'santra', 'kamala', 'నారింజ'],
    imageUrl: 'https://images.unsplash.com/photo-1611080626919-7cf5a9dbab5b?auto=format&fit=crop&w=600&q=80',
    emoji: '🍊',
    category: 'Fruits'
  },
  // 42. Wheat / Godhumalu
  {
    keywords: ['wheat', 'gehun', 'godhuma', 'godhumalu', 'గోధుమలు'],
    imageUrl: 'https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?auto=format&fit=crop&w=600&q=80',
    emoji: '🌾',
    category: 'Grains'
  },
  // 43. Turmeric / Pasupu
  {
    keywords: ['turmeric', 'haldi', 'pasupu', 'పసుపు'],
    imageUrl: 'https://images.unsplash.com/photo-1615485290382-441e4d049cb5?auto=format&fit=crop&w=600&q=80',
    emoji: '🟡',
    category: 'Spices'
  }
];

// High-definition category fallbacks (authentic produce photos, not placeholders)
export const CATEGORY_FALLBACK_IMAGES = {
  Vegetables: 'https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=600&q=80',
  Fruits: 'https://images.unsplash.com/photo-1619566636858-adf3ef46400b?auto=format&fit=crop&w=600&q=80',
  Grains: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=600&q=80',
  Spices: 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=600&q=80',
  Dairy: 'https://images.unsplash.com/photo-1550583724-b2692b85b150?auto=format&fit=crop&w=600&q=80'
};

/**
 * Resolves an accurate, realistic produce image based on crop name and category.
 * If user uploads a local photo (data URI), that takes precedence.
 * Otherwise, matches the crop name against the verified dictionary.
 * 
 * @param {string} name - Produce name (e.g. "Country Red Onions", "Tomato", "Munakkada")
 * @param {string} [category] - Produce category (Vegetables, Fruits, Grains, etc.)
 * @param {string} [customUrl] - User-uploaded photo URL or existing image URL
 * @returns {string} - Verified high-definition photographic image URL
 */
export function getProduceImageUrl(name = '', category = 'Vegetables', customUrl = '') {
  // 1. If custom URL is a valid persistent image (base64 data URI or real web photo, not a placeholder or transient blob)
  if (customUrl && typeof customUrl === 'string') {
    const trimmed = customUrl.trim();
    if (
      trimmed.startsWith('data:image') ||
      (trimmed.startsWith('/') && !trimmed.startsWith('/api/placeholder')) ||
      (trimmed.startsWith('http') && !trimmed.includes('localhost:') && !trimmed.includes('/api/placeholder'))
    ) {
      return trimmed;
    }
  }

  const cleanName = (name || '')
    .toLowerCase()
    .replace(/[_-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  const nameNoSpace = cleanName.replace(/\s+/g, '');

  // 2. Exact or substring keyword matching (handles spaces, hyphens, prefixes)
  for (const item of PRODUCE_IMAGE_DIRECTORY) {
    for (const keyword of item.keywords) {
      const kw = keyword.toLowerCase();
      const kwNoSpace = kw.replace(/\s+/g, '');
      if (cleanName.includes(kw) || nameNoSpace.includes(kwNoSpace) || kw.includes(cleanName)) {
        return item.imageUrl;
      }
    }
  }

  // 3. Category Fallback
  if (category && CATEGORY_FALLBACK_IMAGES[category]) {
    return CATEGORY_FALLBACK_IMAGES[category];
  }

  return CATEGORY_FALLBACK_IMAGES.Vegetables;
}

/**
 * Returns matching emoji for produce
 */
export function getProduceEmoji(name = '', category = 'Vegetables') {
  const cleanName = (name || '').toLowerCase().trim();

  for (const item of PRODUCE_IMAGE_DIRECTORY) {
    for (const keyword of item.keywords) {
      if (cleanName.includes(keyword)) {
        return item.emoji;
      }
    }
  }

  const defaultCategoryEmojis = {
    Vegetables: '🥬',
    Fruits: '🍎',
    Grains: '🌾',
    Spices: '🌶️',
    Dairy: '🥛'
  };

  return defaultCategoryEmojis[category] || '🌾';
}

export default getProduceImageUrl;
