import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import OtpVerification from "./OtpVerification";
import "./Register.css";
import { 
  FaUser, 
  FaEnvelope, 
  FaLock, 
  FaEye, 
  FaEyeSlash,
  FaSpinner,
  FaCheck,
  FaTimes,
  FaArrowRight,
  FaUserPlus
} from 'react-icons/fa';

function Register({ onRegisterSuccess }) {
  const [formData, setFormData] = useState({
    name: "",
    surname: "",
    email: "",
    password: "",
  });

  const [showOtp, setShowOtp] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [strength, setStrength] = useState({ level: "", width: "0%", score: 0 });
  const [fieldErrors, setFieldErrors] = useState({});
  const [focusedField, setFocusedField] = useState(null);
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    
    // Clear field error when user starts typing
    if (fieldErrors[name]) {
      setFieldErrors(prev => ({ ...prev, [name]: false }));
    }
    
    if (name === "password") {
      evaluateStrength(value);
    }
  };

  const handleFocus = (fieldName) => {
    setFocusedField(fieldName);
  };

  const handleBlur = () => {
    setFocusedField(null);
  };

  const evaluateStrength = (password) => {
    let score = 0;
    let feedback = [];

    if (password.length >= 8) score += 25;
    else feedback.push("At least 8 characters");

    if (/[A-Z]/.test(password)) score += 25;
    else feedback.push("One uppercase letter");

    if (/[a-z]/.test(password)) score += 25;
    else feedback.push("One lowercase letter");

    if (/[0-9]/.test(password)) score += 25;
    else feedback.push("One number");

    if (/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) score += 25;

    let level = "Very Weak";
    if (score >= 100) level = "Very Strong";
    else if (score >= 75) level = "Strong";
    else if (score >= 50) level = "Medium";
    else if (score >= 25) level = "Weak";

    setStrength({ 
      level, 
      width: `${Math.min(score, 100)}%`, 
      score,
      feedback: feedback.slice(0, 2)
    });
  };

  const getStrengthColor = () => {
    if (strength.score >= 100) return "#10b981"; // green
    if (strength.score >= 75) return "#3b82f6"; // blue
    if (strength.score >= 50) return "#f59e0b"; // amber
    if (strength.score >= 25) return "#ef4444"; // red
    return "#6b7280"; // gray
  };

  const validateForm = () => {
    const errors = {};
    
    if (!formData.name.trim()) errors.name = true;
    if (!formData.surname.trim()) errors.surname = true;
    if (!formData.email.trim()) errors.email = true;
    else if (!/\S+@\S+\.\S+/.test(formData.email)) errors.email = true;
    if (!formData.password) errors.password = true;
    else if (formData.password.length < 6) errors.password = true;

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    console.log('🚀 Starting registration...', formData);

    if (!validateForm()) {
      toast.error("❌ Please fix the errors above");
      return;
    }

    setLoading(true);

    try {
      console.log('📤 Sending registration request...');
      const response = await fetch("http://localhost:5000/register", {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          "Accept": "application/json"
        },
        body: JSON.stringify(formData),
      });

      console.log('📊 Response status:', response.status);
      const data = await response.json();
      console.log('📋 Response data:', data);

      if (data.success) {
        toast.success("🎉 " + data.message);
        setShowOtp(true);
      } else {
        toast.error("❌ " + (data.message || "Registration failed"));
      }

    } catch (error) {
      console.error("❌ Registration error:", error);
      toast.error("❌ Server error. Please check if the backend is running.");
    } finally {
      setLoading(false);
    }
  };

  const handleOtpVerified = (userData) => {
    console.log('✅ OTP verified, user data:', userData);
    toast.success("🎉 Registration completed successfully!");
    
    if (onRegisterSuccess) {
      onRegisterSuccess(userData);
    }
    
    // Navigate to login page
    setTimeout(() => {
      navigate('/login');
    }, 2000);
  };

  if (showOtp) {
    return (
      <OtpVerification 
        email={formData.email} 
        onVerified={handleOtpVerified}
        onBackToRegister={() => setShowOtp(false)}
      />
    );
  }

  return (
    <div className="register-page">
      {/* Background Elements */}
      <div className="bg-decoration">
        <div className="floating-shape shape-1"></div>
        <div className="floating-shape shape-2"></div>
        <div className="floating-shape shape-3"></div>
        <div className="floating-shape shape-4"></div>
      </div>

      <div className="register-container">
        <div className="register-card">
          {/* Close Button */}
          <button className="close-btn" onClick={() => navigate('/')}>
            <FaTimes />
          </button>

          {/* Header */}
          <div className="register-header">
            <div className="icon-wrapper">
              <FaUserPlus className="register-icon" />
            </div>
            <h1 className="register-title">Create Account</h1>
            <p className="register-subtitle">
              Join us today and start building amazing resumes
            </p>
          </div>

          {/* Form */}
          <form className="register-form" onSubmit={handleSubmit}>
            <div className="form-row">
              {/* First Name */}
              <div className={`input-group ${fieldErrors.name ? 'error' : ''} ${focusedField === 'name' ? 'focused' : ''}`}>
                <div className="input-icon">
                  <FaUser />
                </div>
                <input
                  type="text"
                  name="name"
                  placeholder="First Name"
                  value={formData.name}
                  onChange={handleChange}
                  onFocus={() => handleFocus('name')}
                  onBlur={handleBlur}
                  disabled={loading}
                  className={fieldErrors.name ? 'invalid' : ''}
                />
                {formData.name && !fieldErrors.name && (
                  <FaCheck className="success-icon" />
                )}
              </div>

              {/* Last Name */}
              <div className={`input-group ${fieldErrors.surname ? 'error' : ''} ${focusedField === 'surname' ? 'focused' : ''}`}>
                <div className="input-icon">
                  <FaUser />
                </div>
                <input
                  type="text"
                  name="surname"
                  placeholder="Last Name"
                  value={formData.surname}
                  onChange={handleChange}
                  onFocus={() => handleFocus('surname')}
                  onBlur={handleBlur}
                  disabled={loading}
                  className={fieldErrors.surname ? 'invalid' : ''}
                />
                {formData.surname && !fieldErrors.surname && (
                  <FaCheck className="success-icon" />
                )}
              </div>
            </div>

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
                <FaCheck className="success-icon" />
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
                placeholder="Password (min 6 characters)"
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

            {/* Password Strength */}
            {formData.password && (
              <div className="password-strength">
                <div className="strength-bar-bg">
                  <div 
                    className="strength-bar-fill" 
                    style={{ 
                      width: strength.width, 
                      backgroundColor: getStrengthColor() 
                    }}
                  ></div>
                </div>
                <div className="strength-info">
                  <span 
                    className="strength-level"
                    style={{ color: getStrengthColor() }}
                  >
                    {strength.level}
                  </span>
                  {strength.feedback.length > 0 && (
                    <span className="strength-tips">
                      Need: {strength.feedback.join(', ')}
                    </span>
                  )}
                </div>
              </div>
            )}

            {/* Submit Button */}
            <button 
              type="submit" 
              className="register-btn"
              disabled={loading}
            >
              {loading ? (
                <>
                  <FaSpinner className="spinner" />
                  Creating Account...
                </>
              ) : (
                <>
                  <FaUserPlus />
                  Create Account
                  <FaArrowRight className="arrow" />
                </>
              )}
            </button>

            {/* Login Link */}
            <div className="auth-switch">
              <p>
                Already have an account?{' '}
                <button
                  type="button"
                  className="switch-btn"
                  onClick={() => navigate('/login')}
                  disabled={loading}
                >
                  Sign In
                </button>
              </p>
            </div>
          </form>

          {/* Features */}
          <div className="features">
            <div className="feature">
              <span className="feature-icon">🚀</span>
              <span>Quick Setup</span>
            </div>
            <div className="feature">
              <span className="feature-icon">🔒</span>
              <span>Secure</span>
            </div>
            <div className="feature">
              <span className="feature-icon">📧</span>
              <span>Email Verification</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Register;
