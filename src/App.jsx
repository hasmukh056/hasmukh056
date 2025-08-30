import React, { useState, useEffect } from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import { ThemeProvider, createTheme } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';

// Import components
import Navbar from "./Navbar";
import Home from "./pages/Home/Home";
import Login from "./pages/Login/Login";
import Register from "./pages/Register/Register";
import ForgotPassword from "./pages/Forgot/ForgotPassword";
import Dashboard from "./pages/Dashboard/Dashboard";
import Profile from "./pages/Profile/Profile";
import Settings from "./pages/Settings/Settings";
import AdminDashboard from "./pages/admin/AdminDashboard";

// Toast notifications
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

// ✅ THEME CONFIGURATION
const theme = createTheme({
  palette: {
    primary: { main: '#1976d2' },
    secondary: { main: '#dc004e' },
    error: { main: '#f44336' },
  },
  typography: {
    fontFamily: '"Roboto", "Helvetica", "Arial", sans-serif',
  },
});

// ✅ HELPER FUNCTIONS
function getStoredUser() {
  try {
    const saved = localStorage.getItem("user");
    return saved ? JSON.parse(saved) : null;
  } catch {
    localStorage.removeItem("user");
    return null;
  }
}

function getStoredAdmin() {
  try {
    const saved = localStorage.getItem("admin");
    return saved ? JSON.parse(saved) : null;
  } catch {
    localStorage.removeItem("admin");
    return null;
  }
}

// ✅ PROTECTED ROUTE COMPONENTS
const ProtectedUserRoute = ({ children }) => {
  const user = getStoredUser();
  
  if (!user) {
    console.log('❌ No user found, redirecting to login');
    return <Navigate to="/login" replace />;
  }
  
  console.log('✅ User authenticated:', user.email);
  return children;
};

const ProtectedAdminRoute = ({ children }) => {
  const admin = getStoredAdmin();
  
  if (!admin) {
    console.log('❌ No admin found, redirecting to login');
    return <Navigate to="/login" replace />;
  }
  
  console.log('✅ Admin authenticated:', admin.email);
  return children;
};

// ✅ MAIN APP COMPONENT
function App() {
  const [user, setUser] = useState(null);
  const [admin, setAdmin] = useState(null);
  const [loading, setLoading] = useState(true);

  // ✅ CHECK AUTHENTICATION ON APP START
  useEffect(() => {
    const storedUser = getStoredUser();
    const storedAdmin = getStoredAdmin();
    
    setUser(storedUser);
    setAdmin(storedAdmin);
    setLoading(false);
    
    console.log('🔍 Auth Check - User:', !!storedUser, 'Admin:', !!storedAdmin);
  }, []);

  // ✅ LOGIN SUCCESS HANDLER
  const handleLoginSuccess = (userData) => {
    console.log('✅ Login success handler called:', userData);
    
    if (userData.role === 'admin') {
      setAdmin(userData);
      setUser(null);
    } else {
      setUser(userData);
      setAdmin(null);
    }
  };

  // ✅ LOGOUT HANDLER
  const handleLogout = () => {
    console.log('🚪 Logging out...');
    localStorage.removeItem('user');
    localStorage.removeItem('admin');
    setUser(null);
    setAdmin(null);
  };

  if (loading) {
    return (
      <div style={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        height: '100vh',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
      }}>
        <div style={{ color: 'white', fontSize: '1.2rem' }}>Loading...</div>
      </div>
    );
  }

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Router>
        <div className="App">
          <Routes>
            {/* ✅ PUBLIC ROUTES */}
            <Route path="/" element={<Home />} />
            
            <Route 
              path="/login" 
              element={
                user || admin ? (
                  <Navigate to={admin ? "/admin/dashboard" : "/dashboard"} replace />
                ) : (
                  <Login onLoginSuccess={handleLoginSuccess} />
                )
              } 
            />
            
            <Route 
              path="/register" 
              element={
                user || admin ? (
                  <Navigate to={admin ? "/admin/dashboard" : "/dashboard"} replace />
                ) : (
                  <Register />
                )
              } 
            />
            
            <Route path="/forgot-password" element={<ForgotPassword />} />

            {/* ✅ PROTECTED USER ROUTES */}
            <Route 
              path="/dashboard" 
              element={
                <ProtectedUserRoute>
                  <Dashboard onLogout={handleLogout} />
                </ProtectedUserRoute>
              } 
            />
            
            <Route 
              path="/profile" 
              element={
                <ProtectedUserRoute>
                  <Profile onLogout={handleLogout} />
                </ProtectedUserRoute>
              } 
            />
            
            <Route 
              path="/settings" 
              element={
                <ProtectedUserRoute>
                  <Settings onLogout={handleLogout} />
                </ProtectedUserRoute>
              } 
            />

            {/* ✅ PROTECTED ADMIN ROUTES */}
            <Route 
              path="/admin/dashboard" 
              element={
                <ProtectedAdminRoute>
                  <AdminDashboard onLogout={handleLogout} />
                </ProtectedAdminRoute>
              } 
            />

            {/* ✅ 404 REDIRECT */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>

          {/* ✅ TOAST NOTIFICATIONS */}
          <ToastContainer
            position="top-right"
            autoClose={5000}
            hideProgressBar={false}
            newestOnTop={false}
            closeOnClick
            rtl={false}
            pauseOnFocusLoss
            draggable
            pauseOnHover
            theme="colored"
            style={{ zIndex: 9999 }}
          />
        </div>
      </Router>
    </ThemeProvider>
  );
}

export default App;
