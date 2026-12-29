/**
 * User Roles in the Direct Farmer-Consumer Marketplace
 */
const ROLES = Object.freeze({
  FARMER: 'FARMER',
  CONSUMER: 'CONSUMER',
  BULK_BUYER: 'BULK_BUYER',
  BULKBUYER: 'BULK_BUYER',
  FACILITATOR: 'FACILITATOR',
  ADMIN: 'ADMIN'
});

const ALL_ROLES = ['FARMER', 'CONSUMER', 'BULK_BUYER', 'BULKBUYER', 'FACILITATOR', 'ADMIN'];

module.exports = {
  ROLES,
  ALL_ROLES
};
