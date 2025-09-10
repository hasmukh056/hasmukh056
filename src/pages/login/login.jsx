import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import io from "socket.io-client";
import "react-toastify/dist/ReactToastify.css";
import ForgotPassword from "../forgot/ForgotPassword";
import "./AuthForm.css";
import { 
  FaUser, 
  FaEnvelope, 
  FaLock, 
  FaEye, 
  FaEyeSlash,
  FaSpinner,
  FaArrowRight,
  FaSignInAlt,
  FaUserShield,
  FaToggleOn,
  FaToggleOff,
  FaTimes,
  FaKey // Added for forgot password icon
} from 'react-icons/fa';

function Login({ onLoginSuccess }) {
  const [formData, setFormData] = useState({ email: "", password: "" });
  const [socket, setSocket] = useState(null);
  const [loading, setLoading] = useState(false);
  const [loginMode, setLoginMode] = useState("user");
  const [showPassword, setShowPassword] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState('Connecting...');
  const [fieldErrors, setFieldErrors] = useState({});
  const [focusedField, setFocusedField] = useState(null);
  // ✅ NEW: Added forgot password state
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const navigate = useNavigate();

  // Socket connection setup (keeping existing code)
  useEffect(() => {
    let socketInstance = null;
    const connectSocket = async () => {
      try {
        const socketUrl = 'http://localhost:5000';
        console.log('🔄 Attempting to connect to:', socketUrl);
        socketInstance = io(socketUrl, {
          transports: ['polling', 'websocket'],
          autoConnect: true,
          reconnection: true
        });
        setSocket(socketInstance);

        socketInstance.on('connect', () => {
          setConnectionStatus('Connected ✅');
          console.log('✅ Socket connected:', socketInstance.id);
        });

        socketInstance.on('disconnect', () => {
          setConnectionStatus('Disconnected ❌');
        });

        socketInstance.on('connect_error', (error) => {
          setConnectionStatus('Connection Error ⚠️');
          console.error('❌ Socket error:', error);
        });
      } catch (error) {
        console.error('❌ Socket setup error:', error);
        setConnectionStatus('Setup Error ❌');
      }
    };

    const checkServer = async () => {
      try {
        const response = await fetch('http://localhost:5000/health');
        if (response.ok) {
          connectSocket();
        } else {
          setConnectionStatus('Server Offline ❌');
        }
      } catch (error) {
        console.error('❌ Server check failed:', error);
        setConnectionStatus('Server Offline ❌');
        toast.error('❌ Cannot reach server. Please start the backend.');
      }
    };

    checkServer();

    return () => {
      if (socketInstance) {
        socketInstance.removeAllListeners();
        socketInstance.close();
      }
    };
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    
    // Clear field error when user starts typing
    if (fieldErrors[name]) {
      setFieldErrors(prev => ({ ...prev, [name]: false }));
    }
  };

  const handleFocus = (fieldName) => {
    setFocusedField(fieldName);
  };

  const handleBlur = () => {
    setFocusedField(null);
  };

  const handleModeToggle = () => {
    const newMode = loginMode === 'user' ? 'admin' : 'user';
    setLoginMode(newMode);
    setFormData({ email: "", password: "" });
    setFieldErrors({});
  };

  const validateForm = () => {
    const errors = {};
    
    if (!formData.email.trim()) errors.email = true;
    else if (!/\S+@\S+\.\S+/.test(formData.email)) errors.email = true;
    if (!formData.password) errors.password = true;
    else if (formData.password.length < 6) errors.password = true;

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    console.log('🚀 Starting login...', { email: formData.email, mode: loginMode });

    if (!validateForm()) {
      toast.error("❌ Please fix the errors above");
      return;
    }

    setLoading(true);

    try {
      const endpoint = loginMode === 'admin' ? 'admin-login' : 'login';
      const apiUrl = `http://localhost:5000/${endpoint}`;
      console.log('🔄 Making request to:', apiUrl);

      const response = await fetch(apiUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Accept": "application/json"
        },
        body: JSON.stringify(formData),
      });

      console.log('📊 Response status:', response.status);

      if (!response.ok) {
        const errorText = await response.text();
        let errorData;
        try {
          errorData = JSON.parse(errorText);
        } catch {
          errorData = { message: errorText };
        }

        if (response.status === 400) {
          throw new Error(errorData.message || 'Bad request - please check your input data');
        } else if (response.status === 401) {
          throw new Error('Invalid credentials - please check your email and password');
        } else if (response.status === 404) {
          throw new Error('Login endpoint not found - please check if backend is running properly');
        } else if (response.status >= 500) {
          throw new Error('Server error - please try again later');
        } else {
          throw new Error(errorData.message || `Server error: ${response.status}`);
        }
      }

      const data = await response.json();
      console.log('✅ Login response:', data);

      if (data.success) {
        const userData = data.user || data.admin;
        const userDataWithRole = {
          ...userData,
          role: loginMode,
          loginTime: new Date().toISOString()
        };

        // Save to localStorage
        if (loginMode === 'admin') {
          localStorage.setItem('admin', JSON.stringify(userData));
          localStorage.removeItem('user');
        } else {
          localStorage.setItem('user', JSON.stringify(userData));
          localStorage.removeItem('admin');
        }

        // Emit socket event if connected
        if (socket && socket.connected) {
          const eventType = loginMode === 'admin' ? 'admin-online' : 'user-online';
          socket.emit(eventType, {
            email: userData.email,
            name: userData.name || userData.email.split('@')[0],
            userId: userData._id,
            role: loginMode
          });
        }

        toast.success(`🎉 ${loginMode === 'admin' ? 'Admin' : 'User'} login successful!`);
        
        if (onLoginSuccess) {
          onLoginSuccess(userDataWithRole);
        }

        // Navigate after success
        setTimeout(() => {
          if (loginMode === 'admin') {
            navigate('/admin/dashboard', { replace: true });
          } else {
            navigate('/dashboard', { replace: true });
          }
        }, 1000);
      } else {
        toast.error("❌ " + (data.message || 'Login failed'));
      }

    } catch (error) {
      console.error("❌ Login error:", error);
      toast.error(`❌ ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  // ✅ NEW: Show forgot password component
  if (showForgotPassword) {
    return (
      <ForgotPassword 
        setView={setShowForgotPassword}
        onBackToLogin={() => setShowForgotPassword(false)}
      />
    );
  }

  return (
    <div className="login-page">
      {/* Background Elements */}
      <div className="bg-decoration">
        <div className="floating-shape shape-1"></div>
        <div className="floating-shape shape-2"></div>
        <div className="floating-shape shape-3"></div>
        <div className="floating-shape shape-4"></div>
      </div>

      <div className="login-container">
        <div className="login-card">
          {/* Close Button */}
          <button className="close-btn" onClick={() => navigate('/')}>
            <FaTimes />
          </button>

          {/* Header */}
          <div className="login-header">
            <div className="icon-wrapper">
              {loginMode === 'admin' ? (
                <FaUserShield className="login-icon" />
              ) : (
                <FaSignInAlt className="login-icon" />
              )}
            </div>
            <h1 className="login-title">
              {loginMode === 'admin' ? '🔐 Admin Portal' : '✨ Welcome Back'}
            </h1>
            <p className="login-subtitle">
              {loginMode === 'admin' 
                ? 'Secure admin access to dashboard' 
                : 'Sign in to your account'
              }
            </p>
          </div>

          {/* Mode Toggle */}
          <div className="mode-toggle">
            <div className="toggle-wrapper">
              <span className={`toggle-label ${loginMode === 'user' ? 'active' : ''}`}>
                <FaUser /> User
              </span>
              <button 
                className="toggle-button"
                onClick={handleModeToggle}
                disabled={loading}
              >
                {loginMode === 'user' ? <FaToggleOff /> : <FaToggleOn />}
              </button>
              <span className={`toggle-label ${loginMode === 'admin' ? 'active' : ''}`}>
                <FaUserShield /> Admin
              </span>
            </div>
          </div>

          {/* Connection Status */}
          <div className="connection-status">
            <span className={`status ${connectionStatus.includes('✅') ? 'connected' : 'disconnected'}`}>
              {connectionStatus}
            </span>
          </div>

          {/* Admin Warning */}
          {loginMode === 'admin' && (
            <div className="admin-warning">
              <div className="warning-content">
                <FaUserShield className="warning-icon" />
                <div>
                  <strong>Admin Access Only</strong>
                  <br />
                  {/* <small>Default: admin12@gmail.com / admin123</small> */}
                </div>
              </div>
            </div>
          )}

          {/* Form */}
          <form className="login-form" onSubmit={handleSubmit}>
            {/* Email */}
            <div className={`input-group full-width ${fieldErrors.email ? 'error' : ''} ${focusedField === 'email' ? 'focused' : ''}`}>
              <div className="input-icon">
                <FaEnvelope />
              </div>
              <input
                type="email"
                name="email"
                placeholder="Email Address"
                value={formData.email}
                onChange={handleChange}
                onFocus={() => handleFocus('email')}
                onBlur={handleBlur}
                disabled={loading}
                className={fieldErrors.email ? 'invalid' : ''}
              />
              {formData.email && !fieldErrors.email && /\S+@\S+\.\S+/.test(formData.email) && (
                <div className="success-icon">✓</div>
              )}
            </div>

            {/* Password */}
            <div className={`input-group full-width ${fieldErrors.password ? 'error' : ''} ${focusedField === 'password' ? 'focused' : ''}`}>
              <div className="input-icon">
                <FaLock />
              </div>
              <input
                type={showPassword ? "text" : "password"}
                name="password"
                placeholder="Password"
                value={formData.password}
                onChange={handleChange}
                onFocus={() => handleFocus('password')}
                onBlur={handleBlur}
                disabled={loading}
                className={fieldErrors.password ? 'invalid' : ''}
              />
              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword(!showPassword)}
                tabIndex={-1}
              >
                {showPassword ? <FaEyeSlash /> : <FaEye />}
              </button>
            </div>

            {/* ✅ NEW: Forgot Password Link */}
            {loginMode === 'user' && (
              <div className="forgot-password-link">
                <button
                  type="button"
                  className="forgot-btn"
                  onClick={() => setShowForgotPassword(true)}
                  disabled={loading}
                >
                  <FaKey className="forgot-icon" />
                  Forgot Password?
                </button>
              </div>
            )}

            {/* Submit Button */}
            <button 
              type="submit" 
              className={`login-btn ${loginMode}`}
              disabled={loading}
            >
              {loading ? (
                <>
                  <FaSpinner className="spinner" />
                  Signing in...
                </>
              ) : (
                <>
                  {loginMode === 'admin' ? <FaUserShield /> : <FaSignInAlt />}
                  {loginMode === 'admin' ? 'Access Admin Panel' : 'Enter Dashboard'}
                  <FaArrowRight className="arrow" />
                </>
              )}
            </button>

            {/* Register Link */}
            {loginMode === 'user' && (
              <div className="auth-switch">
                <p>
                  Don't have an account?{' '}
                  <button
                    type="button"
                    className="switch-btn"
                    onClick={() => navigate('/register')}
                    disabled={loading}
                  >
                    Register here ✨
                  </button>
                </p>
              </div>
            )}
          </form>

          {/* Features */}
          <div className="features">
            <div className="feature">
              <span className="feature-icon">🚀</span>
              <span>Fast Login</span>
            </div>
            <div className="feature">
              <span className="feature-icon">🔒</span>
              <span>Secure</span>
            </div>
            <div className="feature">
              <span className="feature-icon">📊</span>
              <span>Dashboard Access</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Login;
