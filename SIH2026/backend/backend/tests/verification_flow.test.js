const authService = require('../src/services/authService');
const productService = require('../src/services/productService');
const orderService = require('../src/services/orderService');
const { sequelize, syncSchema, User, Farmer, Product } = require('../src/models');

async function runVerification() {
  console.log('--- STARTING IDENTITY VERIFICATION & RESTRICTION TEST SUITE ---');

  await sequelize.sync();
  if (syncSchema) await syncSchema();

  // 1. Create a dummy farmer user
  const farmerEmail = `testfarmer_${Date.now()}@example.com`;
  const farmerUser = await User.create({
    name: 'Test Farmer Ramesh',
    email: farmerEmail,
    password: 'Password123!',
    role: 'FARMER',
    phone: '+91 98480 12345',
    location: 'Bhimavaram',
  });

  const farmerRecord = await Farmer.create({
    userId: farmerUser.id,
    name: farmerUser.name,
    phone: farmerUser.phone,
    location: farmerUser.location,
    isVerified: false,
  });

  console.log(`✓ Created test farmer: ${farmerUser.email} (User ID: ${farmerUser.id}, Farmer ID: ${farmerRecord.id})`);

  // 2. Test produce listing restriction before verification
  try {
    await productService.createProduct({
      farmerId: farmerUser.id,
      name: 'Fresh Organic Tomatoes',
      category: 'Vegetables',
      pricePerKg: 28,
      stockQuantity: 100,
    });
    console.error('❌ FAILED: Farmer listed produce without profile completion and ID verification!');
    process.exit(1);
  } catch (err) {
    console.log(`✓ BLOCKED Produce Listing as expected: "${err.message}"`);
  }

  // 3. Test OTP generation for Aadhaar
  const otpRes = await authService.sendVerificationOtp(farmerUser.id, {
    idType: 'aadhaar',
    idNumber: '234567890123'
  });
  console.log(`✓ OTP dispatched: code=${otpRes.otp}, masked=${otpRes.maskedId}`);

  // 4. Test OTP verification
  const verifyRes = await authService.verifyOtp(farmerUser.id, {
    otp: otpRes.otp
  });
  console.log(`✓ OTP verification response: isVerified=${verifyRes.user.isVerified}, idType=${verifyRes.user.idType}`);

  // 5. Complete farmer profile fields (village, acres, farmingType)
  await authService.updateProfile(farmerUser.id, {
    village: 'Kovvada',
    acres: 4.5,
    farmingType: 'Organic',
  });

  const updatedFarmerUser = await User.findByPk(farmerUser.id);
  console.log(`✓ Farmer profile completed: village=${updatedFarmerUser.village}, acres=${updatedFarmerUser.acres}`);

  // 6. Test produce listing AFTER profile completion and ID verification
  const product = await productService.createProduct({
    farmerId: farmerUser.id,
    name: 'Fresh Organic Tomatoes',
    category: 'Vegetables',
    pricePerKg: 28,
    stockQuantity: 100,
  });
  console.log(`✓ Successfully listed produce after verification: Product ID ${product.id} ("${product.name}")`);

  // 7. Test consumer ordering restriction
  const consumerEmail = `testconsumer_${Date.now()}@example.com`;
  const consumerUser = await User.create({
    name: 'Test Consumer Ananya',
    email: consumerEmail,
    password: 'Password123!',
    role: 'CONSUMER',
    phone: '+91 99887 76655',
    location: 'Bhimavaram',
  });

  console.log(`✓ Created test consumer: ${consumerUser.email} (ID: ${consumerUser.id})`);

  // Try ordering before profile completion & ID verification
  try {
    await orderService.createOrder({
      userId: consumerUser.id,
      buyerName: consumerUser.name,
      buyerPhone: consumerUser.phone,
      buyerAddress: 'Flat 101, Somavaram, Bhimavaram',
      farmerId: farmerUser.id,
      items: [{ productId: product.id, qtyKg: 5, pricePerKg: 28 }],
      totalAmount: 140,
    });
    console.error('❌ FAILED: Consumer placed order without profile completion and ID verification!');
    process.exit(1);
  } catch (err) {
    console.log(`✓ BLOCKED Consumer Order as expected: "${err.message}"`);
  }

  // 8. Verify consumer with PAN card
  const consumerOtpRes = await authService.sendVerificationOtp(consumerUser.id, {
    idType: 'pan',
    idNumber: 'ABCDE1234F'
  });
  await authService.verifyOtp(consumerUser.id, { otp: consumerOtpRes.otp });
  await authService.updateProfile(consumerUser.id, {
    deliveryAddress: 'Flat 101, Somavaram, Bhimavaram',
    preferredSlot: 'Morning 6am-9am',
  });

  console.log('✓ Consumer verified PAN card & completed profile');

  // Try ordering AFTER verification
  const order = await orderService.createOrder({
    userId: consumerUser.id,
    buyerName: consumerUser.name,
    buyerPhone: consumerUser.phone,
    buyerAddress: 'Flat 101, Somavaram, Bhimavaram',
    farmerId: farmerUser.id,
    items: [{ productId: product.id, qtyKg: 5, pricePerKg: 28 }],
    totalAmount: 140,
  });
  console.log(`✓ Successfully placed order after verification: Order ID ${order.id} (Status: ${order.status})`);

  // 9. Clean up test records
  await order.destroy().catch(() => {});
  await product.destroy().catch(() => {});
  await farmerUser.destroy().catch(() => {});
  await consumerUser.destroy().catch(() => {});

  console.log('--- ALL REQUIREMENTS VERIFIED SUCCESSFULLY! ---');
  process.exit(0);
}

runVerification().catch((err) => {
  console.error('Verification error:', err);
  process.exit(1);
});
