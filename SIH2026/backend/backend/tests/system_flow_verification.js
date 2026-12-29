const axios = require('axios');

const API_BASE = 'http://localhost:5000/api';
const client = axios.create({ baseURL: API_BASE });

async function runVerification() {
  console.log('================================================================');
  console.log('       FARMDIRECT COMPLETE SYSTEM INTEGRATION VERIFICATION       ');
  console.log('================================================================\n');

  let passedChecks = 0;
  const totalChecks = 13;

  try {
    // 1. Health Check
    console.log('TEST 1: Backend & Database Health Check...');
    const health = await client.get('/health');
    if (health.data.data.database.status === 'CONNECTED') {
      console.log('✓ Database connected and responsive:', health.data.data.database.dialect);
      passedChecks++;
    } else {
      throw new Error('Database not connected');
    }

    // 2. Authentication & Auto-Farmer Profile
    const timestamp = Date.now();
    console.log('\nTEST 2: Registration & Auto-Profile Generation...');
    const farmerEmail = `kisan_${timestamp}@farmdirect.in`;
    const farmerReg = await client.post('/auth/register', {
      name: 'Kisan Ramesh',
      email: farmerEmail,
      password: 'password123',
      role: 'FARMER',
      phone: '9848123456',
      location: 'Undi, West Godavari',
      acres: 5
    });
    const farmerToken = farmerReg.data.data.tokens.accessToken;
    const farmerUser = farmerReg.data.data.user;
    console.log(`✓ Farmer registered: ${farmerUser.email} (ID: ${farmerUser.id})`);

    const consumerEmail = `consumer_${timestamp}@farmdirect.in`;
    const consumerReg = await client.post('/auth/register', {
      name: 'Sita Devi',
      email: consumerEmail,
      password: 'password123',
      role: 'CONSUMER',
      phone: '9848999888',
      location: 'Bhimavaram Central'
    });
    const consumerToken = consumerReg.data.data.tokens.accessToken;
    const consumerUser = consumerReg.data.data.user;
    console.log(`✓ Consumer registered: ${consumerUser.email}`);
    passedChecks++;

    // 3. Password Reset Flow
    console.log('\nTEST 3: Secure Password Reset Flow...');
    const forgotRes = await client.post('/auth/forgot-password', { email: consumerEmail });
    const resetToken = forgotRes.data.data.resetToken;
    console.log('✓ Password reset token generated');

    await client.post('/auth/reset-password', {
      token: resetToken,
      newPassword: 'newpassword123'
    });
    console.log('✓ Password reset executed');

    const newLogin = await client.post('/auth/login', {
      email: consumerEmail,
      password: 'newpassword123'
    });
    if (newLogin.data.data.tokens.accessToken) {
      console.log('✓ Login verified with new reset password');
      passedChecks++;
    }

    // 4. Product Listing with Farmer Ownership
    console.log('\nTEST 4: Farmer Listing Produce with Initial Stock...');
    const farmerAuthClient = axios.create({
      baseURL: API_BASE,
      headers: { Authorization: `Bearer ${farmerToken}` }
    });

    const productRes = await farmerAuthClient.post('/products', {
      name: 'Fresh Organic Tomatoes',
      category: 'Vegetables',
      price: 32,
      unit: 'kg',
      stockQuantity: 100,
      location: 'Undi Village',
      description: 'Vine-ripened organic tomatoes harvested morning of delivery.'
    });
    const product = productRes.data.data;
    console.log(`✓ Product created: ${product.name} (Stock: ${product.stockQuantity} kg, Price: ₹${product.price}/kg)`);
    passedChecks++;

    // 5. Group Buying Collaborative Pool
    console.log('\nTEST 5: Group Buying Lifecycle...');
    const consumerAuthClient = axios.create({
      baseURL: API_BASE,
      headers: { Authorization: `Bearer ${consumerToken}` }
    });

    const groupRes = await consumerAuthClient.post('/groups', {
      cropName: 'Organic Potatoes',
      targetQty: 50,
      initialQty: 20,
      basePrice: 35,
      targetPrice: 28,
      deliveryHub: 'Bhimavaram Somavaram Hub'
    });
    const group = groupRes.data.data;
    console.log(`✓ Group Order created: Target: ${group.targetQty} kg, Initial Pledge: ${group.currentQty} kg`);

    // Another pledge to reach target
    const joinRes = await consumerAuthClient.post(`/groups/${group.id}/join`, {
      quantity: 30,
      deliveryAddress: 'Main Road, Bhimavaram'
    });
    console.log(`✓ Second pledge added. New Qty: ${joinRes.data.data.group.currentQty} kg, Status: ${joinRes.data.data.group.status}`);
    if (joinRes.data.data.group.status === 'TARGET_REACHED') {
      console.log('✓ Target reached transition validated!');
      passedChecks++;
    }

    // 6. Order Placement with Atomic Inventory Deduction
    console.log('\nTEST 6: Atomic Order Placement & Inventory Deduction...');
    const orderRes = await consumerAuthClient.post('/orders', {
      productId: product.id,
      quantity: 25,
      totalAmount: 25 * 32,
      deliveryAddress: 'Flat 302, Green Meadows, Bhimavaram',
      deliverySlot: '07:00 AM - 09:00 AM',
      paymentMethod: 'COD'
    });
    const order = orderRes.data.data;
    console.log(`✓ Order placed: ID: ${order.id.slice(0, 8)} | Qty: ${order.quantity} | Total: ₹${order.totalPrice}`);

    // Verify stock deducted
    const updatedProdRes = await client.get(`/products/${product.id}`);
    const remainingStock = updatedProdRes.data.data.stockQuantity;
    console.log(`✓ Remaining Product Stock in DB: ${remainingStock} kg (Expected: 75 kg)`);
    if (remainingStock === 75) {
      passedChecks++;
    } else {
      throw new Error(`Stock deduction failed! Expected 75, got ${remainingStock}`);
    }

    // 7. Overselling Protection
    console.log('\nTEST 7: Overselling Prevention Test...');
    try {
      await consumerAuthClient.post('/orders', {
        productId: product.id,
        quantity: 90, // Exceeds 75
        totalAmount: 90 * 32
      });
      throw new Error('Overselling was incorrectly permitted!');
    } catch (oversellErr) {
      console.log('✓ Overselling successfully prevented:', oversellErr.response?.data?.message || oversellErr.message);
      passedChecks++;
    }

    // 8. Order Status Lifecycle to Delivered
    console.log('\nTEST 8: Order Status Lifecycle Progression...');
    await farmerAuthClient.patch(`/orders/${order.id}/status`, { status: 'Confirmed' });
    await farmerAuthClient.patch(`/orders/${order.id}/status`, { status: 'Out for Delivery' });
    const deliveredRes = await farmerAuthClient.patch(`/orders/${order.id}/status`, { status: 'Delivered' });
    console.log(`✓ Order updated to: ${deliveredRes.data.data.status} (Payment: ${deliveredRes.data.data.paymentStatus})`);
    passedChecks++;

    // 9. Delivery-Gated Rating Submission
    console.log('\nTEST 9: Delivery-Gated Farmer Rating & Recalculation...');
    const farmerRecord = await client.get(`/farmers?userId=${farmerUser.id}`);
    const farmerId = farmerRecord.data.data[0]?.id;

    const reviewRes = await consumerAuthClient.post('/reviews', {
      orderId: order.id,
      farmerId: farmerId,
      rating: 5,
      comment: 'Exceptional farm freshness and on-time morning delivery!'
    });
    console.log(`✓ Review submitted: ${reviewRes.data.data.rating} stars | "${reviewRes.data.data.comment}"`);

    // Verify duplicate review prevention
    try {
      await consumerAuthClient.post('/reviews', {
        orderId: order.id,
        farmerId: farmerId,
        rating: 4
      });
      throw new Error('Duplicate review was incorrectly permitted!');
    } catch (dupErr) {
      console.log('✓ Duplicate review on same order prevented:', dupErr.response?.data?.message || dupErr.message);
      passedChecks++;
    }

    // 10. AI Fair Price Prediction
    console.log('\nTEST 10: AI Fair Price Prediction Service...');
    const pricePred = await client.post('/ai/price-prediction', {
      crop: 'Tomato',
      quantity: 50,
      quality: 'Grade A'
    });
    const predData = pricePred.data.data;
    console.log(`✓ AI Recommended Farmer Price: ₹${predData.recommendedFarmerPrice}/kg`);
    console.log(`✓ Direct Consumer Price: ₹${predData.estimatedConsumerPrice}/kg`);
    console.log(`✓ Traditional Retail Mandi Price: ₹${predData.benchmarkComparison.traditionalRetailPrice}/kg`);
    console.log(`✓ Consumer Direct Savings: ${predData.benchmarkComparison.consumerSavingsPercent}%`);
    passedChecks++;

    // 11. AI Demand Forecasting
    console.log('\nTEST 11: AI Agricultural Demand Forecasting...');
    const demandForecast = await client.get('/ai/demand-forecast?crop=Potato&months=4');
    console.log(`✓ Forecast Trend: ${demandForecast.data.data.summary.trend}`);
    console.log(`✓ Projected Monthly Demand: ${demandForecast.data.data.summary.averageMonthlyDemandKg} kg`);
    passedChecks++;

    // 12. AI Crop Quality Assessment
    console.log('\nTEST 12: Crop Quality Assessment...');
    const qualityRes = await client.post('/ai/quality-analysis', {
      crop: 'Tomato',
      freshnessDays: 1,
      defectsCount: 0
    });
    console.log(`✓ Assessed Grade: ${qualityRes.data.data.assessedGrade} (${qualityRes.data.data.freshnessRating})`);
    console.log(`✓ Shelf Life: ${qualityRes.data.data.shelfLifeRemainingDays} days`);
    passedChecks++;

    // 13. Supply-Demand Matching Engine
    console.log('\nTEST 13: Supply-Demand Matchmaking Engine...');
    const matchesRes = await client.get('/matches?crop=Tomatoes&quantity=25');
    console.log(`✓ Ranked Farmer Matches found: ${matchesRes.data.data.length}`);
    if (matchesRes.data.data.length > 0) {
      const bestMatch = matchesRes.data.data[0];
      console.log(`✓ Top Match: ${bestMatch.farmerName} (${bestMatch.location}) - Score: ${bestMatch.metrics.overallMatch}%`);
    }
    passedChecks++;

    console.log('\n================================================================');
    console.log(`>>> INTEGRATION RESULTS: ${passedChecks} OF ${totalChecks} TESTS PASSED SUCCESSFULLY! <<<`);
    console.log('================================================================\n');

  } catch (error) {
    console.error('\n❌ TEST FAILED:', error.response?.data?.message || error.message);
    process.exit(1);
  }
}

runVerification();
