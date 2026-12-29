const { sequelize, User, Farmer, Product, Order, Demand, GroupOrder, GroupMember, Review, Notification } = require('../src/models');

async function inspect() {
  await sequelize.authenticate();
  console.log('--- DATABASE INSPECTION ---');

  const users = await User.count();
  const farmers = await Farmer.count();
  const products = await Product.count();
  const orders = await Order.count();
  const demands = await Demand.count();
  const groupOrders = await GroupOrder.count();

  console.log(`Users:       ${users}`);
  console.log(`Farmers:     ${farmers}`);
  console.log(`Products:    ${products}`);
  console.log(`Orders:      ${orders}`);
  console.log(`Demands:     ${demands}`);
  console.log(`GroupOrders: ${groupOrders}`);

  console.log('\n--- USERS IN DB ---');
  const userList = await User.findAll({ attributes: ['id', 'name', 'email', 'role', 'phone', 'location'] });
  userList.forEach(u => console.log(`[${u.role}] ${u.name} <${u.email}> (${u.phone || 'no phone'}) - ${u.location}`));

  console.log('\n--- FARMERS IN DB ---');
  const farmerList = await Farmer.findAll();
  farmerList.forEach(f => console.log(`Farmer: ${f.name} - ${f.location} (Phone: ${f.phone}) - Rating: ${f.rating}`));

  console.log('\n--- PRODUCTS BY CATEGORY ---');
  const prods = await Product.findAll({ attributes: ['name', 'category', 'price', 'unit', 'stockQuantity', 'location'] });
  const byCat = {};
  prods.forEach(p => {
    byCat[p.category] = byCat[p.category] || [];
    byCat[p.category].push(`${p.name} (₹${p.price}/${p.unit}, stock: ${p.stockQuantity})`);
  });
  for (const cat in byCat) {
    console.log(`\n[${cat}] (${byCat[cat].length} items):`);
    byCat[cat].forEach(item => console.log(`  - ${item}`));
  }

  process.exit(0);
}

inspect().catch(e => {
  console.error(e);
  process.exit(1);
});
