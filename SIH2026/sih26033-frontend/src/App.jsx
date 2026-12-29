import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';

// Layouts
import PublicLayout from './layouts/PublicLayout';
import FarmerLayout from './layouts/FarmerLayout';
import ConsumerLayout from './layouts/ConsumerLayout';
import BulkBuyerLayout from './layouts/BulkBuyerLayout';
import AdminLayout from './layouts/AdminLayout';

// Public pages
import LandingPage from './pages/landing/LandingPage';
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';

// Farmer pages
import FarmerDashboard from './pages/farmer/FarmerDashboard';
import AddProduce from './pages/farmer/AddProduce';
import MyProduce from './pages/farmer/MyProduce';
import NearbyDemand from './pages/farmer/NearbyDemand';
import FarmerOrders from './pages/farmer/FarmerOrders';
import CollectionSchedule from './pages/farmer/CollectionSchedule';
import FarmerEarnings from './pages/farmer/FarmerEarnings';

// Consumer pages
import ConsumerHome from './pages/consumer/ConsumerHome';
import ProductDetails from './pages/consumer/ProductDetails';
import CartPage from './pages/consumer/CartPage';
import CheckoutPage from './pages/consumer/CheckoutPage';
import ConsumerOrders from './pages/consumer/ConsumerOrders';
import OrderTracking from './pages/consumer/OrderTracking';
import PaymentFailurePage from './pages/consumer/PaymentFailurePage';
import GroupBuyingPage from './pages/consumer/GroupBuyingPage';

// Bulk buyer pages
import BulkDashboard from './pages/bulkBuyer/BulkDashboard';
import CreateDemand from './pages/bulkBuyer/CreateDemand';
import FarmerMatches from './pages/bulkBuyer/FarmerMatches';
import BulkOrders from './pages/bulkBuyer/BulkOrders';

// Admin pages
import AdminDashboard from './pages/admin/AdminDashboard';
import FarmerVerification from './pages/admin/FarmerVerification';
import SystemAnalytics from './pages/admin/SystemAnalytics';

// Facilitator
import FacilitatorDashboard from './pages/facilitator/FacilitatorDashboard';

// Aggregation pages
import DemandAggregation from './pages/aggregation/DemandAggregation';
import DeliveryAggregation from './pages/aggregation/DeliveryAggregation';

// Common pages
import ProfilePage from './pages/common/ProfilePage';

// Protected route wrapper
function ProtectedRoute({ children, allowedRoles }) {
  const { isAuthenticated, role, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-farm-600"></div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/auth/login" replace />;
  }

  if (allowedRoles) {
    const normRole = (role || '').toLowerCase().replace(/[-_]/g, '');
    const allowed = allowedRoles.map((r) => r.toLowerCase().replace(/[-_]/g, ''));
    if (!allowed.includes(normRole)) {
      // Redirect to appropriate dashboard based on role
      const roleRedirects = {
        farmer: '/farmer/dashboard',
        consumer: '/home',
        bulkbuyer: '/bulk/dashboard',
        bulk: '/bulk/dashboard',
        admin: '/admin/dashboard',
        facilitator: '/facilitator/dashboard',
      };
      return <Navigate to={roleRedirects[normRole] || roleRedirects[role] || '/'} replace />;
    }
  }

  return children;
}

export default function App() {
  return (
    <Routes>
      {/* Public routes */}
      <Route element={<PublicLayout />}>
        <Route path="/" element={<LandingPage />} />
        <Route path="/auth/login" element={<LoginPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/auth/register" element={<RegisterPage />} />
        <Route path="/register" element={<RegisterPage />} />
      </Route>

      {/* Farmer routes */}
      <Route
        element={
          <ProtectedRoute allowedRoles={['farmer']}>
            <FarmerLayout />
          </ProtectedRoute>
        }
      >
        <Route path="/farmer/dashboard" element={<FarmerDashboard />} />
        <Route path="/farmer/add-produce" element={<AddProduce />} />
        <Route path="/farmer/my-produce" element={<MyProduce />} />
        <Route path="/farmer/nearby-demand" element={<NearbyDemand />} />
        <Route path="/farmer/orders" element={<FarmerOrders />} />
        <Route path="/farmer/collection" element={<CollectionSchedule />} />
        <Route path="/farmer/earnings" element={<FarmerEarnings />} />
        <Route path="/farmer/profile" element={<ProfilePage />} />
      </Route>

      {/* Consumer routes */}
      <Route
        element={
          <ProtectedRoute allowedRoles={['consumer']}>
            <ConsumerLayout />
          </ProtectedRoute>
        }
      >
        <Route path="/home" element={<ConsumerHome />} />
        <Route path="/community-buying" element={<GroupBuyingPage />} />
        <Route path="/product/:id" element={<ProductDetails />} />
        <Route path="/cart" element={<CartPage />} />
        <Route path="/checkout" element={<CheckoutPage />} />
        <Route path="/orders" element={<ConsumerOrders />} />
        <Route path="/tracking/:orderId" element={<OrderTracking />} />
        <Route path="/profile" element={<ProfilePage />} />
        <Route path="/payment-failure" element={<PaymentFailurePage />} />
      </Route>

      {/* Bulk buyer routes */}
      <Route
        element={
          <ProtectedRoute allowedRoles={['bulkbuyer', 'bulk_buyer', 'bulk']}>
            <BulkBuyerLayout />
          </ProtectedRoute>
        }
      >
        <Route path="/bulk/dashboard" element={<BulkDashboard />} />
        <Route path="/bulk/orders" element={<BulkOrders />} />
        <Route path="/bulk/create-demand" element={<CreateDemand />} />
        <Route path="/bulk/matches" element={<FarmerMatches />} />
        <Route path="/bulk/profile" element={<ProfilePage />} />
      </Route>

      {/* Admin routes */}
      <Route
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <AdminLayout />
          </ProtectedRoute>
        }
      >
        <Route path="/admin/dashboard" element={<AdminDashboard />} />
        <Route path="/admin/verification" element={<FarmerVerification />} />
        <Route path="/admin/analytics" element={<SystemAnalytics />} />
        <Route path="/aggregation/demand" element={<DemandAggregation />} />
        <Route path="/aggregation/delivery" element={<DeliveryAggregation />} />
        <Route path="/admin/profile" element={<ProfilePage />} />
      </Route>

      {/* Facilitator routes */}
      <Route
        element={
          <ProtectedRoute allowedRoles={['facilitator']}>
            <AdminLayout />
          </ProtectedRoute>
        }
      >
        <Route path="/facilitator/dashboard" element={<FacilitatorDashboard />} />
        <Route path="/facilitator/profile" element={<ProfilePage />} />
      </Route>

      {/* Catch all - redirect to landing */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
