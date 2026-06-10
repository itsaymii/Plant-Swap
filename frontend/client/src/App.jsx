import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, AuthContext } from './context/AuthContext';
import { useContext } from 'react';

import Navbar from './components/NavBar';
import Landing from './pages/Landing';
import Login from './pages/Login';
import Register from './pages/Register';
import Home from './pages/Home';
import ListPlant from './pages/ListPlant';
import PlantDetails from './pages/PlantDetails';
import Trades from './pages/Trades';
import TradeDetail from './pages/TradeDetail';
import AdminDashboard from './pages/Dashboard';
import Rewards from './pages/Rewards';
import Subscriptions from './pages/Subscriptions';
import Leaderboard from './pages/Leaderboard';
import AdminAnalytics from './pages/AdminAnalytics';

const ProtectedRoute = ({ children }) => {
  const { token, user } = useContext(AuthContext);

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  const isAdmin =
    user?.is_admin === true ||
    user?.is_staff === true ||
    user?.is_superuser === true;

  if (isAdmin) {
    return <Navigate to="/admin/dashboard" replace />;
  }

  return children;
};

const AdminRoute = ({ children }) => {
  const { token, user } = useContext(AuthContext);

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  const isAdmin =
    user?.is_admin === true ||
    user?.is_staff === true ||
    user?.is_superuser === true;

  if (!isAdmin) {
    return <Navigate to="/marketplace" replace />;
  }

  return children;
};

function App() {
  return (
    <AuthProvider>
      <Router>
        <Navbar />
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          <Route
            path="/marketplace"
            element={
              <ProtectedRoute>
                <Home />
              </ProtectedRoute>
            }
          />

          <Route
            path="/list-plant"
            element={
              <ProtectedRoute>
                <ListPlant />
              </ProtectedRoute>
            }
          />

          <Route
            path="/plant/:id"
            element={
              <ProtectedRoute>
                <PlantDetails />
              </ProtectedRoute>
            }
          />

          <Route
            path="/trades"
            element={
              <ProtectedRoute>
                <Trades />
              </ProtectedRoute>
            }
          />

          <Route
            path="/trades/:id"
            element={
              <ProtectedRoute>
                <TradeDetail />
              </ProtectedRoute>
            }
          />

          <Route path="/dashboard" element={<Navigate to="/rewards" replace />} />

          <Route
            path="/rewards"
            element={
              <ProtectedRoute>
                <Rewards />
              </ProtectedRoute>
            }
          />

          <Route
            path="/subscriptions"
            element={
              <ProtectedRoute>
                <Subscriptions />
              </ProtectedRoute>
            }
          />

          <Route
            path="/leaderboard"
            element={
              <ProtectedRoute>
                <Leaderboard />
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin/dashboard"
            element={
              <AdminRoute>
                <AdminDashboard />
              </AdminRoute>
            }
          />

          <Route
            path="/admin/analytics"
            element={
              <AdminRoute>
                <AdminAnalytics />
              </AdminRoute>
            }
          />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;