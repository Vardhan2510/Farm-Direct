const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');
const { sequelize, User, Farmer, Product, Order } = require('../src/models');

const STANDARD_FARMERS = [
  {
    email: 'ravi.farmer@farmdirect.in',
    name: 'Ravi Kumar',
    phone: '+91 98480 12345',
    location: 'Bhimavaram, West Godavari',
    rating: 4.9,
    experienceYears: 12,
    farmSize: '6.5 Acres'
  },
  {
    email: 'suresh.verma@farmdirect.in',
    name: 'Suresh Verma',
    phone: '+91 98480 23456',
    location: 'Palakollu, West Godavari',
    rating: 4.8,
    experienceYears: 15,
    farmSize: '8 Acres'
  },
  {
    email: 'lakshmi.devi@farmdirect.in',
    name: 'Lakshmi Devi',
    phone: '+91 98480 34567',
    location: 'Tanuku, West Godavari',
    rating: 4.9,
    experienceYears: 9,
    farmSize: '4 Acres'
  },
  {
    email: 'venkata.rao@farmdirect.in',
    name: 'Venkata Rao',
    phone: '+91 98480 45678',
    location: 'Narsapur, West Godavari',
    rating: 4.8,
    experienceYears: 18,
    farmSize: '10 Acres'
  },
  {
    email: 'padma.reddy@farmdirect.in',
    name: 'Padma Reddy',
    phone: '+91 98480 56789',
    location: 'Undi, West Godavari',
    rating: 5.0,
    experienceYears: 14,
    farmSize: '7 Acres'
  },
  {
    email: 'koteswara.rao@farmdirect.in',
    name: 'Koteswara Rao',
    phone: '+91 98480 67890',
    location: 'Ravaram, West Godavari',
    rating: 4.8,
    experienceYears: 11,
    farmSize: '5 Acres'
  }
];

const STANDARD_PRODUCTS = [
  // ================= 1. FRUITS =================
  {
    name: 'Banginapalli Mangoes',
    category: 'Fruits',
    price: 85,
    unit: 'kg',
    stockQuantity: 450,
    location: 'Narsapur, West Godavari',
    farmerIndex: 3,
    imageUrl: 'https://images.unsplash.com/photo-1601493700631-2b16ec4b4716?auto=format&fit=crop&w=600&q=80',
    description: 'Golden, fiberless GI-tagged Andhra Banginapalli table mangoes with exceptional natural sweetness.',
    isOrganic: true
  },
  {
    name: 'Yelakki Bananas',
    category: 'Fruits',
    price: 42,
    unit: 'kg',
    stockQuantity: 380,
    location: 'Undi, West Godavari',
    farmerIndex: 4,
    imageUrl: 'https://images.unsplash.com/photo-1603833665858-e61d17a86224?auto=format&fit=crop&w=600&q=80',
    description: 'Naturally tree-ripened small aromatic Yelakki bananas packed with rich nutrients and delicate skin.',
    isOrganic: true
  },
  {
    name: 'Country Red Papaya',
    category: 'Fruits',
    price: 32,
    unit: 'kg',
    stockQuantity: 280,
    location: 'Bhimavaram, West Godavari',
    farmerIndex: 0,
    imageUrl: 'https://images.unsplash.com/photo-1517282009859-f000ec3b26fe?auto=format&fit=crop&w=600&q=80',
    description: 'Deep red sweet pulp country papaya, rich in digestive enzymes with zero artificial chemical ripening.',
    isOrganic: true
  },
  {
    name: 'Tender Coconut',
    category: 'Fruits',
    price: 35,
    unit: 'piece',
    stockQuantity: 500,
    location: 'Palakollu, West Godavari',
    farmerIndex: 1,
    imageUrl: 'https://images.unsplash.com/photo-1537191072641-5e19cc173c6a?auto=format&fit=crop&w=600&q=80',
    description: 'Fresh sweet water-rich green tender coconuts plucked directly from coastal Godavari groves.',
    isOrganic: true
  },
  {
    name: 'Fresh Guava',
    category: 'Fruits',
    price: 45,
    unit: 'kg',
    stockQuantity: 220,
    location: 'Ravaram, West Godavari',
    farmerIndex: 5,
    imageUrl: 'https://images.unsplash.com/photo-1536511135899-73e449a557b6?auto=format&fit=crop&w=600&q=80',
    description: 'Crisp pink Allahabad Safeda style guavas, rich in Vitamin C and natural fiber.',
    isOrganic: true
  },
  {
    name: 'Mosambi Sweet Lime',
    category: 'Fruits',
    price: 55,
    unit: 'kg',
    stockQuantity: 350,
    location: 'Undi, West Godavari',
    farmerIndex: 4,
    imageUrl: 'https://images.unsplash.com/photo-1582979512210-99b6a53386f9?auto=format&fit=crop&w=600&q=80',
    description: 'Juicy, refreshing sweet lime freshly plucked from citrus orchards in Godavari.',
    isOrganic: true
  },
  {
    name: 'Sweet Summer Watermelon',
    category: 'Fruits',
    price: 22,
    unit: 'kg',
    stockQuantity: 600,
    location: 'Ravaram, West Godavari',
    farmerIndex: 5,
    imageUrl: 'https://images.unsplash.com/photo-1587049352846-4a222e784d38?auto=format&fit=crop&w=600&q=80',
    description: 'Thirst-quenching sweet red watermelon grown along natural riverbeds.',
    isOrganic: true
  },
  {
    name: 'Organic Dragonfruit',
    category: 'Fruits',
    price: 65,
    unit: 'kg',
    stockQuantity: 150,
    location: 'Palakollu, West Godavari',
    farmerIndex: 1,
    imageUrl: 'https://images.unsplash.com/photo-1527325678964-54921661f888?auto=format&fit=crop&w=600&q=80',
    description: 'Exotic pink dragonfruit with vibrant antioxidant-rich flesh and natural sweetness.',
    isOrganic: true
  },

  // ================= 2. VEGETABLES =================
  {
    name: 'Fresh Vine Tomatoes',
    category: 'Vegetables',
    price: 28,
    unit: 'kg',
    stockQuantity: 450,
    location: 'Bhimavaram, West Godavari',
    farmerIndex: 0,
    imageUrl: 'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&w=600&q=80',
    description: 'Naturally vine-ripened, pesticide-free juicy farm tomatoes picked morning of delivery.',
    isOrganic: true
  },
  {
    name: 'Farm Fresh Potatoes',
    category: 'Vegetables',
    price: 25,
    unit: 'kg',
    stockQuantity: 500,
    location: 'Palakollu, West Godavari',
    farmerIndex: 1,
    imageUrl: 'https://images.unsplash.com/photo-1518977676601-b53f82aba655?auto=format&fit=crop&w=600&q=80',
    description: 'Grade-A earthy potatoes freshly unearthed and cleaned, ideal for all culinary dishes.',
    isOrganic: true
  },
  {
    name: 'Nashik Red Onions',
    category: 'Vegetables',
    price: 28,
    unit: 'kg',
    stockQuantity: 420,
    location: 'Tanuku, West Godavari',
    farmerIndex: 2,
    imageUrl: 'https://images.unsplash.com/photo-1618512496248-a07fe83aa8cb?auto=format&fit=crop&w=600&q=80',
    description: 'Firm, pungent red onions with crisp layers and extended shelf freshness.',
    isOrganic: true
  },
  {
    name: 'Fresh Purple Brinjal',
    category: 'Vegetables',
    price: 28,
    unit: 'kg',
    stockQuantity: 220,
    location: 'Ravaram, West Godavari',
    farmerIndex: 5,
    imageUrl: 'https://images.unsplash.com/photo-1528826007177-f38517ce9a8a?auto=format&fit=crop&w=600&q=80',
    description: 'Tender seedless purple eggplants harvested from Godavari canal side patches.',
    isOrganic: true
  },
  {
    name: 'Crisp Green Cucumbers',
    category: 'Vegetables',
    price: 32,
    unit: 'kg',
    stockQuantity: 210,
    location: 'Ravaram, West Godavari',
    farmerIndex: 5,
    imageUrl: 'https://images.unsplash.com/photo-1604977042946-1eecc30f269e?auto=format&fit=crop&w=600&q=80',
    description: 'Crisp hydration-rich green cucumbers harvested fresh before dawn.',
    isOrganic: true
  },
  {
    name: 'Tender Bhendi (Okra)',
    category: 'Vegetables',
    price: 36,
    unit: 'kg',
    stockQuantity: 190,
    location: 'Undi, West Godavari',
    farmerIndex: 4,
    imageUrl: 'https://images.unsplash.com/photo-1525607551316-4a8e16d1f9ba?auto=format&fit=crop&w=600&q=80',
    description: 'Tender, crunchy green lady fingers plucked fresh without fibrous tips.',
    isOrganic: true
  },
  {
    name: 'Organic Palak (Spinach)',
    category: 'Vegetables',
    price: 22,
    unit: 'bunch',
    stockQuantity: 160,
    location: 'Bhimavaram, West Godavari',
    farmerIndex: 0,
    imageUrl: 'https://images.unsplash.com/photo-1576045057995-568f588f82fb?auto=format&fit=crop&w=600&q=80',
    description: 'Iron-rich tender dark green spinach leaves grown using organic vermicompost.',
    isOrganic: true
  },
  {
    name: 'Crisp Farm Carrots',
    category: 'Vegetables',
    price: 42,
    unit: 'kg',
    stockQuantity: 240,
    location: 'Palakollu, West Godavari',
    farmerIndex: 1,
    imageUrl: 'https://images.unsplash.com/photo-1598170845058-32b9d6a5da37?auto=format&fit=crop&w=600&q=80',
    description: 'Sweet, crunchy orange carrots rich in beta-carotene.',
    isOrganic: true
  },

  // ================= 3. GRAINS =================
  {
    name: 'BPT 5204 Sona Masoori Rice',
    category: 'Grains',
    price: 56,
    unit: 'kg',
    stockQuantity: 1500,
    location: 'Bhimavaram, West Godavari',
    farmerIndex: 0,
    imageUrl: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=600&q=80',
    description: 'Premium aged single-polished Sona Masoori paddy cultivated in the Godavari canal delta.',
    isOrganic: false
  },
  {
    name: 'Organic Brown Rice',
    category: 'Grains',
    price: 75,
    unit: 'kg',
    stockQuantity: 800,
    location: 'Undi, West Godavari',
    farmerIndex: 4,
    imageUrl: 'https://images.unsplash.com/photo-1536304993881-ff6e9eefa2a6?auto=format&fit=crop&w=600&q=80',
    description: 'Unpolished whole grain brown rice retaining essential germ and dietary bran nutrients.',
    isOrganic: true
  },
  {
    name: 'MP Sharbati Whole Wheat Atta',
    category: 'Grains',
    price: 44,
    unit: 'kg',
    stockQuantity: 900,
    location: 'Palakollu, West Godavari',
    farmerIndex: 1,
    imageUrl: 'https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?auto=format&fit=crop&w=600&q=80',
    description: 'Stone ground whole golden wheat flour yielding soft, wholesome rotis.',
    isOrganic: true
  },
  {
    name: 'Pearl Millet (Bajra)',
    category: 'Grains',
    price: 38,
    unit: 'kg',
    stockQuantity: 600,
    location: 'Ravaram, West Godavari',
    farmerIndex: 5,
    imageUrl: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=600&q=80',
    description: 'Nutrient-dense native pearl millet grains cultivated by sustainable dryland farmers.',
    isOrganic: true
  },
  {
    name: 'Finger Millet (Ragi)',
    category: 'Grains',
    price: 48,
    unit: 'kg',
    stockQuantity: 550,
    location: 'Undi, West Godavari',
    farmerIndex: 4,
    imageUrl: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=600&q=80',
    description: 'High calcium reddish-brown finger millet grains for nutritious porridges and rotis.',
    isOrganic: true
  },

  // ================= 4. SPICES =================
  {
    name: 'Guntur Stemless Red Chilli Powder',
    category: 'Spices',
    price: 195,
    unit: 'kg',
    stockQuantity: 220,
    location: 'Palakollu, West Godavari',
    farmerIndex: 1,
    imageUrl: 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=600&q=80',
    description: 'Pure sun-dried Guntur Sannam chillies stone-pounded with authentic aroma and natural red color.',
    isOrganic: true
  },
  {
    name: 'Organic Salem Turmeric Powder',
    category: 'Spices',
    price: 220,
    unit: 'kg',
    stockQuantity: 180,
    location: 'Undi, West Godavari',
    farmerIndex: 4,
    imageUrl: 'https://images.unsplash.com/photo-1615485500704-8e990f9900f7?auto=format&fit=crop&w=600&q=80',
    description: 'Golden yellow farm turmeric with high curcumin content (above 4%), naturally cured and milled.',
    isOrganic: true
  },
  {
    name: 'Malabar Black Peppercorns',
    category: 'Spices',
    price: 680,
    unit: 'kg',
    stockQuantity: 95,
    location: 'Bhimavaram, West Godavari',
    farmerIndex: 0,
    imageUrl: 'https://images.unsplash.com/photo-1509358271058-acd22cc93898?auto=format&fit=crop&w=600&q=80',
    description: 'Whole bold black peppercorns sun-dried to lock in intense piperine aroma and spice.',
    isOrganic: true
  },
  {
    name: 'Idukki Bold Green Cardamom',
    category: 'Spices',
    price: 1850,
    unit: 'kg',
    stockQuantity: 50,
    location: 'Palakollu, West Godavari',
    farmerIndex: 1,
    imageUrl: 'https://images.unsplash.com/photo-1599987141071-f5810d32e21a?auto=format&fit=crop&w=600&q=80',
    description: '8mm bold green cardamom pods harvested with exquisite sweet floral fragrance.',
    isOrganic: true
  },
  {
    name: 'Crushed Coriander Seeds',
    category: 'Spices',
    price: 130,
    unit: 'kg',
    stockQuantity: 160,
    location: 'Ravaram, West Godavari',
    farmerIndex: 5,
    imageUrl: 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=600&q=80',
    description: 'Sun-dried aromatic whole coriander seeds from local spice farms.',
    isOrganic: true
  },

  // ================= 5. DAIRY (MILK ONLY) =================
  {
    name: 'Pure Godavari Buffalo Milk',
    category: 'Dairy',
    price: 70,
    unit: 'L',
    stockQuantity: 350,
    location: 'Bhimavaram, West Godavari',
    farmerIndex: 0,
    imageUrl: 'https://images.unsplash.com/photo-1550583724-b2692b85b150?auto=format&fit=crop&w=600&q=80',
    description: 'Fresh whole Murrah buffalo milk with natural 7% fat content, delivered unadulterated.',
    isOrganic: true
  },
  {
    name: 'Desi Gir Cow Whole Milk',
    category: 'Dairy',
    price: 62,
    unit: 'L',
    stockQuantity: 280,
    location: 'Undi, West Godavari',
    farmerIndex: 4,
    imageUrl: 'https://images.unsplash.com/photo-1563636619-e9143da7973b?auto=format&fit=crop&w=600&q=80',
    description: 'A2 pure whole milk from free-grazing indigenous Gir cows, chilled immediately after milking.',
    isOrganic: true
  },
  {
    name: 'Farm Fresh A2 Cow Milk',
    category: 'Dairy',
    price: 58,
    unit: 'L',
    stockQuantity: 200,
    location: 'Bhimavaram, West Godavari',
    farmerIndex: 0,
    imageUrl: 'https://images.unsplash.com/photo-1528750997573-59b89d56f4f7?auto=format&fit=crop&w=600&q=80',
    description: 'Raw, unpasteurized natural A2 cow milk from grass-fed local dairy cows.',
    isOrganic: true
  }
];

async function sync() {
  try {
    await sequelize.authenticate();
    console.log('Database connected successfully.');

    // 1. Setup Standard Farmers
    const passwordHash = await bcrypt.hash('demo123', 10);
    const createdFarmers = [];

    for (const f of STANDARD_FARMERS) {
      let user = await User.findOne({ where: { email: f.email } });
      if (!user) {
        user = await User.create({
          id: uuidv4(),
          name: f.name,
          email: f.email,
          password: passwordHash,
          role: 'FARMER',
          phone: f.phone,
          location: f.location
        });
      }

      let farmer = await Farmer.findOne({ where: { userId: user.id } });
      if (!farmer) {
        farmer = await Farmer.create({
          id: uuidv4(),
          userId: user.id,
          name: f.name,
          location: f.location,
          phone: f.phone,
          rating: f.rating,
          experienceYears: f.experienceYears,
          farmSize: f.farmSize,
          isVerified: true
        });
      } else {
        await farmer.update({
          name: f.name,
          location: f.location,
          phone: f.phone,
          rating: f.rating
        });
      }
      createdFarmers.push(farmer);
    }
    console.log(`Verified ${createdFarmers.length} standard farmers.`);

    // 2. Upsert Canonical Standard Products First
    const productMap = {};
    for (const item of STANDARD_PRODUCTS) {
      const assignedFarmer = createdFarmers[item.farmerIndex] || createdFarmers[0];
      let existing = await Product.findOne({ where: { name: item.name } });

      if (existing) {
        await existing.update({
          farmerId: assignedFarmer.id,
          category: item.category,
          price: item.price,
          unit: item.unit,
          stockQuantity: item.stockQuantity,
          location: item.location,
          imageUrl: item.imageUrl,
          description: item.description,
          isOrganic: item.isOrganic
        });
      } else {
        existing = await Product.create({
          id: uuidv4(),
          farmerId: assignedFarmer.id,
          name: item.name,
          category: item.category,
          price: item.price,
          unit: item.unit,
          stockQuantity: item.stockQuantity,
          location: item.location,
          imageUrl: item.imageUrl,
          description: item.description,
          isOrganic: item.isOrganic
        });
      }
      productMap[item.name] = existing;
    }
    console.log(`Upserted ${Object.keys(productMap).length} canonical standard products.`);

    // 3. Safely reassign any existing order references from old/duplicate products to canonical products
    const tomatoCanonical = productMap['Fresh Vine Tomatoes'];
    const potatoCanonical = productMap['Farm Fresh Potatoes'];
    const brinjalCanonical = productMap['Fresh Purple Brinjal'];
    const cucumberCanonical = productMap['Crisp Green Cucumbers'];
    const dragonfruitCanonical = productMap['Organic Dragonfruit'];

    const allOld = await Product.findAll();
    for (const oldP of allOld) {
      if (!productMap[oldP.name]) {
        let target = null;
        const low = oldP.name.toLowerCase();
        if (low.includes('tomato')) target = tomatoCanonical;
        else if (low.includes('potato')) target = potatoCanonical;
        else if (low.includes('brinjal')) target = brinjalCanonical;
        else if (low.includes('cucumber')) target = cucumberCanonical;
        else if (low.includes('dragon')) target = dragonfruitCanonical;

        if (target) {
          await Order.update({ productId: target.id, farmerId: target.farmerId }, { where: { productId: oldP.id } });
        }
      }
    }

    // Now safely remove obsolete duplicate products
    let deletedCount = 0;
    const currentProds = await Product.findAll();
    const canonicalIds = new Set(Object.values(productMap).map(p => p.id));
    for (const p of currentProds) {
      if (!canonicalIds.has(p.id)) {
        await p.destroy();
        deletedCount++;
      }
    }
    console.log(`Cleaned up ${deletedCount} redundant/duplicate products.`);

    // 4. Ensure demo users exist
    const demoAccounts = [
      { name: 'Ravi Kumar (Farmer)', email: 'ravi@farm.in', role: 'FARMER', phone: '+91 9876543210', location: 'Undi, West Godavari' },
      { name: 'Priya Sharma (Consumer)', email: 'priya@farm.in', role: 'CONSUMER', phone: '+91 9876543211', location: 'Bhimavaram' },
      { name: 'FreshMart Supermarket', email: 'freshmart@farm.in', role: 'BULK_BUYER', phone: '+91 9876543212', location: 'Bhimavaram Hub' },
      { name: 'Operations Admin', email: 'admin@farm.in', role: 'ADMIN', phone: '+91 9876543213', location: 'District HQ' },
      { name: 'vardhan', email: 'vardhan@gmail.com', role: 'CONSUMER', phone: '8786564341', location: 'A.S.R.Nagar ,Chinamiram,Bhimavaram' }
    ];

    for (const acc of demoAccounts) {
      let u = await User.findOne({ where: { email: acc.email } });
      if (!u) {
        await User.create({
          id: uuidv4(),
          name: acc.name,
          email: acc.email,
          password: passwordHash,
          role: acc.role,
          phone: acc.phone,
          location: acc.location
        });
      }
    }
    console.log('Verified demo user credentials.');

    // 5. Final verification summary
    const totalProds = await Product.count();
    const byCategory = await Product.findAll({
      attributes: ['category', [sequelize.fn('COUNT', sequelize.col('id')), 'count']],
      group: ['category'],
      raw: true
    });
    console.log('\n--- FINAL SYNCHRONIZATION SUMMARY ---');
    console.log(`Total Products in Database: ${totalProds}`);
    byCategory.forEach(c => console.log(` - ${c.category.padEnd(15)} : ${c.count} items`));

    process.exit(0);
  } catch (err) {
    console.error('Sync failed:', err);
    process.exit(1);
  }
}

sync();
