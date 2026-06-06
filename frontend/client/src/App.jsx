import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, AuthContext } from './context/AuthContext';
import { useContext } from 'react';

// Import Pages
import Landing from './pages/Landing';
import Login from './pages/Login';
import Register from './pages/Register';
import Home from './pages/Home';
import ListPlant from './pages/ListPlant';

// Protected Route Component - Users must be logged in
const ProtectedRoute = ({ children }) => {
  const { token } = useContext(AuthContext);
  if (!token) return <Navigate to="/login" replace />;
  return children;
};

// Public Route - Redirect to marketplace ONLY if already logged in (for login/register pages)
const PublicRoute = ({ children }) => {
  const { token } = useContext(AuthContext);
  if (token) return <Navigate to="/marketplace" replace />;
  return children;
};

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          {/* PUBLIC LANDING ROUTE 
            Inalis ang PublicRoute wrapper para laging pwedeng ma-access ang Landing Page
          */}
          <Route path="/" element={<Landing />} />
          
          {/* AUTHENTICATION ROUTES (Protected from logged-in users) */}
          <Route path="/login" element={
            <PublicRoute><Login /></PublicRoute>
          } />
          <Route path="/register" element={
            <PublicRoute><Register /></PublicRoute>
          } />
          
          {/* PROTECTED APP ROUTES (Requires a valid token) */}
          <Route path="/marketplace" element={
            <ProtectedRoute><Home /></ProtectedRoute>
          } />
          <Route path="/list-plant" element={
            <ProtectedRoute><ListPlant /></ProtectedRoute>
          } />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;