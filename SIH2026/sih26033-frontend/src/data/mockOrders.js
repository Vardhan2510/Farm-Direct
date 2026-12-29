/**
 * FarmDirect Marketplace - Mock Orders Data
 * Logistics tracking, consumer baskets, and bulk fulfillment
 * Demo region: Bhimavaram cluster, West Godavari, Andhra Pradesh
 * Currency: INR (₹)
 */

export const orders = [
  {
    id: 'ORD001',
    type: 'consumer',
    buyerName: 'Priya Sharma',
    buyerPhone: '+91 98490 87654',
    buyerAddress: 'Flat 302, Sri Sai Krishna Nilayam, J.P. Road, Bhimavaram - 534202',
    farmerId: 'F001',
    farmerName: 'Ravi Kumar',
    items: [
      {
        productId: 'P001',
        productName: 'Fresh Vine Tomatoes',
        qtyKg: 5,
        pricePerKg: 28
      },
      {
        productId: 'P002',
        productName: 'BPT 5204 Sona Masoori Rice',
        qtyKg: 25,
        pricePerKg: 56
      }
    ],
    totalAmount: 1540,
    status: 'Delivered',
    paymentMethod: 'UPI',
    paymentStatus: 'Paid',
    deliverySlot: 'Morning (07:00 AM - 10:00 AM)',
    collectionPoint: 'Bhimavaram Central Agri Hub',
    createdAt: '2026-09-02 08:15',
    updatedAt: '2026-09-03 09:45',
    timeline: [
      {
        status: 'Placed',
        timestamp: '2026-09-02 08:15',
        description: 'Order placed by consumer via FarmDirect App'
      },
      {
        status: 'Confirmed',
        timestamp: '2026-09-02 08:30',
        description: 'Farmer Ravi Kumar confirmed produce availability'
      },
      {
        status: 'Farmers Matched',
        timestamp: '2026-09-02 09:00',
        description: 'Quality inspection verified at Bhimavaram farm gate'
      },
      {
        status: 'Route Optimized',
        timestamp: '2026-09-02 18:00',
        description: 'Delivery vehicle route clustered via SmartDispatch AI'
      },
      {
        status: 'Pickup in Progress',
        timestamp: '2026-09-03 06:30',
        description: 'Electric van picked up crate from Bhimavaram Hub'
      },
      {
        status: 'Out for Delivery',
        timestamp: '2026-09-03 08:15',
        description: 'Driver K. Rambabu dispatched for doorstep delivery'
      },
      {
        status: 'Delivered',
        timestamp: '2026-09-03 09:45',
        description: 'Successfully received and OTP verified by Priya Sharma'
      }
    ]
  },
  {
    id: 'ORD002',
    type: 'consumer',
    buyerName: 'K. Satyanarayana',
    buyerPhone: '+91 98491 76543',
    buyerAddress: 'Door No. 4-12, Gandhi Nagar, Near Someswara Temple, Bhimavaram',
    farmerId: 'F003',
    farmerName: 'Lakshmi Devi',
    items: [
      {
        productId: 'P005',
        productName: 'Country Red Onions',
        qtyKg: 10,
        pricePerKg: 32
      },
      {
        productId: 'P006',
        productName: 'Purple Striped Brinjal',
        qtyKg: 3,
        pricePerKg: 24
      }
    ],
    totalAmount: 392,
    status: 'Out for Delivery',
    paymentMethod: 'COD',
    paymentStatus: 'Pending',
    deliverySlot: 'Afternoon (01:00 PM - 03:00 PM)',
    collectionPoint: 'Tanuku Mandi Collection Center',
    createdAt: '2026-09-03 07:10',
    updatedAt: '2026-09-03 13:20',
    timeline: [
      {
        status: 'Placed',
        timestamp: '2026-09-03 07:10',
        description: 'Order placed by consumer'
      },
      {
        status: 'Confirmed',
        timestamp: '2026-09-03 07:45',
        description: 'Produce harvest validated by Tanuku field facilitator'
      },
      {
        status: 'Route Optimized',
        timestamp: '2026-09-03 10:00',
        description: 'Consolidated into Tanuku-Bhimavaram delivery route #2'
      },
      {
        status: 'Pickup in Progress',
        timestamp: '2026-09-03 11:30',
        description: 'Package sorted at Bhimavaram Sub-Hub'
      },
      {
        status: 'Out for Delivery',
        timestamp: '2026-09-03 13:20',
        description: 'Assigned to delivery agent Ch. Naresh (Cash collection: ₹392)'
      }
    ]
  },
  {
    id: 'ORD003',
    type: 'bulk',
    buyerName: 'FreshMart Restaurant',
    buyerPhone: '+91 94401 55667',
    buyerAddress: 'Opp. Head Post Office, Town Railway Station Road, Bhimavaram - 534201',
    farmerId: 'F001',
    farmerName: 'Ravi Kumar',
    items: [
      {
        productId: 'P001',
        productName: 'Fresh Vine Tomatoes',
        qtyKg: 150,
        pricePerKg: 27
      }
    ],
    totalAmount: 4050,
    status: 'Pickup in Progress',
    paymentMethod: 'UPI',
    paymentStatus: 'Paid',
    deliverySlot: 'Early Morning (06:00 AM - 08:00 AM)',
    collectionPoint: 'Bhimavaram Central Agri Hub',
    createdAt: '2026-09-02 16:30',
    updatedAt: '2026-09-03 06:15',
    timeline: [
      {
        status: 'Placed',
        timestamp: '2026-09-02 16:30',
        description: 'Institutional demand auto-matched with Farmer Ravi Kumar'
      },
      {
        status: 'Confirmed',
        timestamp: '2026-09-02 17:00',
        description: 'Contract terms confirmed; 150kg reserved from harvest lot'
      },
      {
        status: 'Farmers Matched',
        timestamp: '2026-09-02 17:30',
        description: 'Farmer Ravi Kumar confirmed packing in standardized 25kg crates'
      },
      {
        status: 'Route Optimized',
        timestamp: '2026-09-02 21:00',
        description: 'Direct farm-to-commercial kitchen transit route scheduled'
      },
      {
        status: 'Pickup in Progress',
        timestamp: '2026-09-03 06:15',
        description: 'Loading 6 crates onto mini freight auto at Bhimavaram Farm'
      }
    ]
  },
  {
    id: 'ORD004',
    type: 'bulk',
    buyerName: 'SRKR Engineering College Mess',
    buyerPhone: '+91 94402 66778',
    buyerAddress: 'Boys Hostel Campus, SRKR Marg, Chinna Amiram, Bhimavaram',
    farmerId: 'F001',
    farmerName: 'Ravi Kumar',
    items: [
      {
        productId: 'P002',
        productName: 'BPT 5204 Sona Masoori Rice',
        qtyKg: 500,
        pricePerKg: 54
      }
    ],
    totalAmount: 27000,
    status: 'Route Optimized',
    paymentMethod: 'Card',
    paymentStatus: 'Paid',
    deliverySlot: 'Morning (09:00 AM - 12:00 PM)',
    collectionPoint: 'Bhimavaram Central Agri Hub',
    createdAt: '2026-09-02 19:40',
    updatedAt: '2026-09-03 08:30',
    timeline: [
      {
        status: 'Placed',
        timestamp: '2026-09-02 19:40',
        description: 'Bulk purchase order issued for hostel kitchen supply'
      },
      {
        status: 'Confirmed',
        timestamp: '2026-09-02 20:15',
        description: 'Direct mill stock reserved at Bhimavaram paddy store'
      },
      {
        status: 'Farmers Matched',
        timestamp: '2026-09-02 21:30',
        description: 'Quality certificate verified (Moisture < 12%)'
      },
      {
        status: 'Route Optimized',
        timestamp: '2026-09-03 08:30',
        description: 'Dedicated 1-ton pickup truck route planned for 10:30 AM dispatch'
      }
    ]
  },
  {
    id: 'ORD005',
    type: 'consumer',
    buyerName: 'M. Durga Prasad',
    buyerPhone: '+91 98492 65432',
    buyerAddress: 'Plot 45, Housing Board Colony, Palakollu Road, Bhimavaram',
    farmerId: 'F005',
    farmerName: 'Padma Reddy',
    items: [
      {
        productId: 'P009',
        productName: 'Yelakki Bananas',
        qtyKg: 4,
        pricePerKg: 42
      },
      {
        productId: 'P010',
        productName: 'Country Red Papaya',
        qtyKg: 3,
        pricePerKg: 28
      }
    ],
    totalAmount: 252,
    status: 'Farmers Matched',
    paymentMethod: 'UPI',
    paymentStatus: 'Paid',
    deliverySlot: 'Evening (05:00 PM - 08:00 PM)',
    collectionPoint: 'Tadepalligudem Logistics Center',
    createdAt: '2026-09-03 09:15',
    updatedAt: '2026-09-03 10:20',
    timeline: [
      {
        status: 'Placed',
        timestamp: '2026-09-03 09:15',
        description: 'Order placed by consumer'
      },
      {
        status: 'Confirmed',
        timestamp: '2026-09-03 09:40',
        description: 'Padma Reddy accepted harvest order from Tadepalligudem'
      },
      {
        status: 'Farmers Matched',
        timestamp: '2026-09-03 10:20',
        description: 'Farmer packaging produce with organic seals'
      }
    ]
  },
  {
    id: 'ORD006',
    type: 'bulk',
    buyerName: 'Hotel Grand Riverview',
    buyerPhone: '+91 94403 77889',
    buyerAddress: 'Near Palakollu Canal Bridge, Bhimavaram By-pass',
    farmerId: 'F004',
    farmerName: 'Venkata Rao',
    items: [
      {
        productId: 'P007',
        productName: 'Banginapalli Mangoes',
        qtyKg: 100,
        pricePerKg: 105
      }
    ],
    totalAmount: 10500,
    status: 'Confirmed',
    paymentMethod: 'UPI',
    paymentStatus: 'Paid',
    deliverySlot: 'Afternoon (02:00 PM - 04:00 PM)',
    collectionPoint: 'Narsapur Agro Cluster Depot',
    createdAt: '2026-09-03 10:30',
    updatedAt: '2026-09-03 11:15',
    timeline: [
      {
        status: 'Placed',
        timestamp: '2026-09-03 10:30',
        description: 'Commercial hospitality booking placed'
      },
      {
        status: 'Confirmed',
        timestamp: '2026-09-03 11:15',
        description: 'Farmer Venkata Rao confirmed export-grade fruit sorting'
      }
    ]
  },
  {
    id: 'ORD007',
    type: 'consumer',
    buyerName: 'V. Sneha Latha',
    buyerPhone: '+91 98493 54321',
    buyerAddress: 'House 12-4-8, Rest House Road, Somavaram, Bhimavaram',
    farmerId: 'F008',
    farmerName: 'Gopi Krishna',
    items: [
      {
        productId: 'P015',
        productName: 'Ridge Gourd (Beerakaya)',
        qtyKg: 2,
        pricePerKg: 36
      },
      {
        productId: 'P016',
        productName: 'Green Lady Finger (Bhendi)',
        qtyKg: 2,
        pricePerKg: 30
      }
    ],
    totalAmount: 132,
    status: 'Placed',
    paymentMethod: 'COD',
    paymentStatus: 'Pending',
    deliverySlot: 'Evening (05:00 PM - 07:00 PM)',
    collectionPoint: 'Attili Farmer Collection Center',
    createdAt: '2026-09-03 12:45',
    updatedAt: '2026-09-03 12:45',
    timeline: [
      {
        status: 'Placed',
        timestamp: '2026-09-03 12:45',
        description: 'Order placed; waiting for farmer harvest confirmation'
      }
    ]
  },
  {
    id: 'ORD008',
    type: 'bulk',
    buyerName: 'Subhamastu Wedding Caterers',
    buyerPhone: '+91 94405 99001',
    buyerAddress: 'Kalyana Mandapam Complex, Old Bus Stand, Bhimavaram',
    farmerId: 'F002',
    farmerName: 'Suresh Verma',
    items: [
      {
        productId: 'P003',
        productName: 'Guntur Green Chilies',
        qtyKg: 80,
        pricePerKg: 72
      }
    ],
    totalAmount: 5760,
    status: 'Delivered',
    paymentMethod: 'UPI',
    paymentStatus: 'Paid',
    deliverySlot: 'Morning (06:00 AM - 08:00 AM)',
    collectionPoint: 'Palakollu Farmer Collection Center',
    createdAt: '2026-09-01 14:00',
    updatedAt: '2026-09-02 08:30',
    timeline: [
      {
        status: 'Placed',
        timestamp: '2026-09-01 14:00',
        description: 'Catering bulk requirement booked'
      },
      {
        status: 'Confirmed',
        timestamp: '2026-09-01 14:30',
        description: 'Farmer Suresh Verma accepted Palakollu order'
      },
      {
        status: 'Farmers Matched',
        timestamp: '2026-09-01 16:00',
        description: 'Spiciness and moisture grade A validated'
      },
      {
        status: 'Route Optimized',
        timestamp: '2026-09-01 20:00',
        description: 'Scheduled with early morning Palakollu-Bhimavaram dispatch'
      },
      {
        status: 'Pickup in Progress',
        timestamp: '2026-09-02 06:15',
        description: 'Collected from Palakollu farm gate'
      },
      {
        status: 'Out for Delivery',
        timestamp: '2026-09-02 07:30',
        description: 'On route to Kalyana Mandapam kitchen'
      },
      {
        status: 'Delivered',
        timestamp: '2026-09-02 08:30',
        description: 'Received by Head Chef Subba Rao'
      }
    ]
  },
  {
    id: 'ORD009',
    type: 'consumer',
    buyerName: 'N. Rajesh Babu',
    buyerPhone: '+91 98494 43210',
    buyerAddress: 'Flat 101, Godavari Towers, DNR College Road, Bhimavaram',
    farmerId: 'F002',
    farmerName: 'Suresh Verma',
    items: [
      {
        productId: 'P004',
        productName: 'Tender Coconut',
        qtyKg: 10,
        pricePerKg: 35
      }
    ],
    totalAmount: 350,
    status: 'Pickup in Progress',
    paymentMethod: 'UPI',
    paymentStatus: 'Paid',
    deliverySlot: 'Morning (08:00 AM - 11:00 AM)',
    collectionPoint: 'Palakollu Farmer Collection Center',
    createdAt: '2026-09-03 06:00',
    updatedAt: '2026-09-03 08:00',
    timeline: [
      {
        status: 'Placed',
        timestamp: '2026-09-03 06:00',
        description: 'Consumer ordered fresh tender coconuts'
      },
      {
        status: 'Confirmed',
        timestamp: '2026-09-03 06:45',
        description: 'Confirmed fresh morning cut by Suresh Verma'
      },
      {
        status: 'Route Optimized',
        timestamp: '2026-09-03 07:15',
        description: 'Added to Palakollu-Bhimavaram Morning Feeder Van'
      },
      {
        status: 'Pickup in Progress',
        timestamp: '2026-09-03 08:00',
        description: 'Loaded at Palakollu rural collection center'
      }
    ]
  },
  {
    id: 'ORD010',
    type: 'bulk',
    buyerName: 'Asram Medical Institute Canteen',
    buyerPhone: '+91 94406 00112',
    buyerAddress: 'Main Hospital Building, Eluru Road, West Godavari',
    farmerId: 'F007',
    farmerName: 'Annapurna',
    items: [
      {
        productId: 'P013',
        productName: 'Coastal Dry Coconuts',
        qtyKg: 200,
        pricePerKg: 45
      },
      {
        productId: 'P014',
        productName: 'Fresh Farm Ginger',
        qtyKg: 30,
        pricePerKg: 95
      }
    ],
    totalAmount: 11850,
    status: 'Placed',
    paymentMethod: 'Card',
    paymentStatus: 'Pending',
    deliverySlot: 'Morning (08:00 AM - 11:00 AM)',
    collectionPoint: 'Amalapuram Rural Hub',
    createdAt: '2026-09-03 14:10',
    updatedAt: '2026-09-03 14:10',
    timeline: [
      {
        status: 'Placed',
        timestamp: '2026-09-03 14:10',
        description: 'Institutional hospital supply order placed; procurement invoice generated'
      }
    ]
  }
];

export default orders;
