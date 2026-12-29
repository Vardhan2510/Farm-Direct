const { User, Farmer, Product, Order } = require('./src/models');

async function viewAllRecords() {
  try {
    console.log('====================================================');
    console.log('       FARMER MARKETPLACE DATABASE RECORDS          ');
    console.log('====================================================\n');

    const users = await User.findAll({ raw: true });
    console.log(`📌 USERS TABLE (${users.length} records):`);
    if (users.length === 0) {
      console.log('   (No users registered yet)');
    } else {
      console.table(users.map(u => ({
        ID: u.id,
        Name: u.name,
        Email: u.email,
        Role: u.role,
        Phone: u.phone || 'N/A',
        Created: u.createdAt
      })));
    }
    console.log('\n----------------------------------------------------\n');

    const farmers = await Farmer.findAll({ raw: true });
    console.log(`🌾 FARMERS TABLE (${farmers.length} records):`);
    if (farmers.length === 0) {
      console.log('   (No farmer profiles created yet)');
    } else {
      console.table(farmers.map(f => ({
        ID: f.id,
        Name: f.name,
        Location: f.location || 'N/A',
        Phone: f.phone || 'N/A',
        Rating: f.rating
      })));
    }
    console.log('\n----------------------------------------------------\n');

    const products = await Product.findAll({ raw: true });
    console.log(`🍎 PRODUCTS TABLE (${products.length} records):`);
    if (products.length === 0) {
      console.log('   (No products listed yet)');
    } else {
      console.table(products.map(p => ({
        ID: p.id,
        Name: p.name,
        Category: p.category,
        Price: `₹${p.price}/${p.unit}`,
        Stock: p.stockQuantity,
        FarmerID: p.farmerId
      })));
    }
    console.log('\n----------------------------------------------------\n');

    const orders = await Order.findAll({ raw: true });
    console.log(`🛒 ORDERS TABLE (${orders.length} records):`);
    if (orders.length === 0) {
      console.log('   (No orders placed yet)');
    } else {
      console.table(orders.map(o => ({
        ID: o.id,
        UserID: o.userId,
        ProductID: o.productId,
        Qty: o.quantity,
        Total: `₹${o.totalPrice}`,
        Status: o.status,
        Payment: o.paymentStatus
      })));
    }
    console.log('\n====================================================');
    process.exit(0);
  } catch (error) {
    console.error('Error fetching database records:', error.message);
    process.exit(1);
  }
}

viewAllRecords();
