/**
 * FarmDirect Marketplace - Mock Users Data
 * Pre-configured accounts for role-based authentication and role switching demos
 * Password for all demo accounts: 'demo123'
 */

export const users = [
  {
    id: 'U001',
    name: 'Ravi Kumar',
    email: 'ravi.kumar@farmdirect.in',
    phone: '+91 98480 12345',
    password: 'demo123',
    role: 'farmer',
    farmerId: 'F001',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
    location: 'Bhimavaram, West Godavari',
    bio: 'Paddy and tomato cultivator with 15 years experience along Godavari canal delta.'
  },
  {
    id: 'U002',
    name: 'Suresh Verma',
    email: 'suresh.verma@farmdirect.in',
    phone: '+91 98481 23456',
    password: 'demo123',
    role: 'farmer',
    farmerId: 'F002',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
    location: 'Palakollu, West Godavari',
    bio: 'Natural farming practitioner specializing in spicy chilies and tender coconut plantations.'
  },
  {
    id: 'U003',
    name: 'Priya Sharma',
    email: 'priya.sharma@example.com',
    phone: '+91 98490 87654',
    password: 'demo123',
    role: 'consumer',
    farmerId: null,
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
    location: 'J.P. Road, Bhimavaram',
    bio: 'Passionate home cook looking for direct-from-farm organic veggies and fresh grains.'
  },
  {
    id: 'U004',
    name: 'FreshMart Restaurant',
    email: 'procurement@freshmart.in',
    phone: '+91 94401 55667',
    password: 'demo123',
    role: 'bulkbuyer',
    farmerId: null,
    avatar: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=150&auto=format&fit=crop&q=80',
    location: 'Town Railway Station Road, Bhimavaram',
    bio: 'Premier multi-cuisine restaurant procuring 500kg+ fresh vegetables and grains weekly.'
  },
  {
    id: 'U005',
    name: 'SRKR College Mess',
    email: 'mess@srkrec.ac.in',
    phone: '+91 94402 66778',
    password: 'demo123',
    role: 'bulkbuyer',
    farmerId: null,
    avatar: 'https://images.unsplash.com/photo-1562774053-701939374585?w=150&auto=format&fit=crop&q=80',
    location: 'Chinna Amiram, Bhimavaram',
    bio: 'Hostel mess catering to 2,500 students daily with bulk paddy and vegetable intake.'
  },
  {
    id: 'U006',
    name: 'Field Officer (Rajesh Varma)',
    email: 'officer.bvrm@farmdirect.gov.in',
    phone: '+91 98488 99001',
    password: 'demo123',
    role: 'facilitator',
    farmerId: null,
    avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&auto=format&fit=crop&q=80',
    location: 'Bhimavaram Agri Hub, West Godavari',
    bio: 'Government-empanelled agri-facilitator assisting farmers with quality checks, logistics, and digital listing.'
  },
  {
    id: 'U007',
    name: 'Admin User',
    email: 'admin@farmdirect.in',
    phone: '+91 98489 00112',
    password: 'demo123',
    role: 'admin',
    farmerId: null,
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    location: 'FarmDirect Central Command, Bhimavaram',
    bio: 'System administrator overseeing marketplace operations, disputes, route dispatch, and price algorithms.'
  }
];

export default users;
