import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import "../login/AuthForm.css"; // Use same styles as Login
import { 
  FaEnvelope, 
  FaLock, 
  FaKey, 
  FaSpinner, 
  FaArrowLeft, 
  FaArrowRight,
  FaTimes 
} from 'react-icons/fa';

function ForgotPassword({ setView, onBackToLogin }) {
  const [step, setStep] = useState(1); // 1: Email, 2: OTP, 3: New Password
  const [formData, setFormData] = useState({
    email: "",
    otp: "",
    newPassword: ""
  });
  const [loading, setLoading] = useState(false);
  const [otpTimer, setOtpTimer] = useState(300); // 5 minutes
  const navigate = useNavigate();

  // Timer for OTP expiration
  React.useEffect(() => {
    let timer;
    if (step === 2 && otpTimer > 0) {
      timer = setInterval(() => {
        setOtpTimer(prev => prev - 1);
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [step, otpTimer]);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleBackToLogin = () => {
    if (onBackToLogin) {
      onBackToLogin();
    } else if (setView) {
      setView(false);
    }
  };

  const requestOtp = async (e) => {
    e.preventDefault();
    if (!formData.email) {
      toast.error("❌ Please enter your email");
      return;
    }

    setLoading(true);
    try {
      const response = await fetch("http://localhost:5000/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: formData.email }),
      });

      const data = await response.json();
      if (data.success) {
        toast.success("✅ OTP sent to your email!");
        setStep(2);
        setOtpTimer(300); // Reset timer
      } else {
        toast.error("❌ " + (data.message || "Failed to send OTP"));
      }
    } catch (error) {
      toast.error("❌ Server error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const resetPassword = async (e) => {
    e.preventDefault();
    if (!formData.otp || !formData.newPassword) {
      toast.error("❌ Please fill all fields");
      return;
    }

    if (formData.newPassword.length < 6) {
      toast.error("❌ Password must be at least 6 characters");
      return;
    }

    setLoading(true);
    try {
      const response = await fetch("http://localhost:5000/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: formData.email,
          otp: formData.otp,
          newPassword: formData.newPassword
        }),
      });

      const data = await response.json();
      if (data.success) {
        toast.success("🎉 Password reset successful!");
        setTimeout(() => {
          handleBackToLogin();
        }, 2000);
      } else {
        toast.error("❌ " + (data.message || "Failed to reset password"));
      }
    } catch (error) {
      toast.error("❌ Server error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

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
              <FaKey className="login-icon" />
            </div>
            <h1 className="login-title">
              {step === 1 ? '🔑 Forgot Password' : step === 2 ? '📧 Enter OTP' : '🔒 New Password'}
            </h1>
            <p className="login-subtitle">
              {step === 1 && "Enter your email to receive reset instructions"}
              {step === 2 && `OTP sent to ${formData.email}`}
              {step === 3 && "Enter your new password"}
            </p>
          </div>

          {/* Step 1: Email Input */}
          {step === 1 && (
            <form className="login-form" onSubmit={requestOtp}>
              <div className="input-group full-width">
                <div className="input-icon">
                  <FaEnvelope />
                </div>
                <input
                  type="email"
                  name="email"
                  placeholder="Enter your email address"
                  value={formData.email}
                  onChange={handleChange}
                  disabled={loading}
                  required
                />
              </div>

              <button 
                type="submit" 
                className="login-btn user"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <FaSpinner className="spinner" />
                    Sending OTP...
                  </>
                ) : (
                  <>
                    <FaEnvelope />
                    Send Reset OTP
                    <FaArrowRight className="arrow" />
                  </>
                )}
              </button>

              <div className="auth-switch">
                <button
                  type="button"
                  className="switch-btn"
                  onClick={handleBackToLogin}
                  disabled={loading}
                >
                  <FaArrowLeft /> Back to Login
                </button>
              </div>
            </form>
          )}

          {/* Step 2: OTP Input */}
          {step === 2 && (
            <form className="login-form" onSubmit={() => setStep(3)}>
              <div className="input-group full-width">
                <div className="input-icon">
                  <FaKey />
                </div>
                <input
                  type="text"
                  name="otp"
                  placeholder="Enter 6-digit OTP"
                  value={formData.otp}
                  onChange={handleChange}
                  disabled={loading}
                  maxLength="6"
                  required
                />
              </div>

              {/* Timer */}
              <div className="timer-section">
                <span className={`timer ${otpTimer <= 60 ? 'urgent' : ''}`}>
                  ⏰ {Math.floor(otpTimer / 60)}:{String(otpTimer % 60).padStart(2, '0')}
                </span>
              </div>

              <button 
                type="submit" 
                className="login-btn user"
                disabled={loading || !formData.otp || formData.otp.length < 6}
              >
                {loading ? (
                  <>
                    <FaSpinner className="spinner" />
                    Verifying...
                  </>
                ) : (
                  <>
                    <FaKey />
                    Verify OTP
                    <FaArrowRight className="arrow" />
                  </>
                )}
              </button>

              <div className="auth-switch">
                <button
                  type="button"
                  className="switch-btn"
                  onClick={requestOtp}
                  disabled={loading}
                >
                  Resend OTP
                </button>
                <button
                  type="button"
                  className="switch-btn"
                  onClick={() => setStep(1)}
                  disabled={loading}
                >
                  <FaArrowLeft /> Back
                </button>
              </div>
            </form>
          )}

          {/* Step 3: New Password */}
          {step === 3 && (
            <form className="login-form" onSubmit={resetPassword}>
              <div className="input-group full-width">
                <div className="input-icon">
                  <FaKey />
                </div>
                <input
                  type="text"
                  name="otp"
                  placeholder="OTP Code"
                  value={formData.otp}
                  onChange={handleChange}
                  disabled={loading}
                  required
                />
              </div>

              <div className="input-group full-width">
                <div className="input-icon">
                  <FaLock />
                </div>
                <input
                  type="password"
                  name="newPassword"
                  placeholder="Enter new password (min 6 characters)"
                  value={formData.newPassword}
                  onChange={handleChange}
                  disabled={loading}
                  minLength="6"
                  required
                />
              </div>

              <button 
                type="submit" 
                className="login-btn user"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <FaSpinner className="spinner" />
                    Resetting...
                  </>
                ) : (
                  <>
                    <FaLock />
                    Reset Password
                    <FaArrowRight className="arrow" />
                  </>
                )}
              </button>

              <div className="auth-switch">
                <button
                  type="button"
                  className="switch-btn"
                  onClick={() => setStep(2)}
                  disabled={loading}
                >
                  <FaArrowLeft /> Back
                </button>
              </div>
            </form>
          )}

          {/* Features */}
          <div className="features">
            <div className="feature">
              <span className="feature-icon">🔒</span>
              <span>Secure Reset</span>
            </div>
            <div className="feature">
              <span className="feature-icon">📧</span>
              <span>Email Verification</span>
            </div>
            <div className="feature">
              <span className="feature-icon">⚡</span>
              <span>Quick Process</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ForgotPassword;

