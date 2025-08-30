import { useState, useEffect, useRef } from "react";
import { toast } from "react-toastify";
import { FaSpinner, FaArrowLeft, FaEnvelope, FaClock, FaShieldAlt } from "react-icons/fa";
import "react-toastify/dist/ReactToastify.css";
import "./Register.css";

function OtpVerification({ email, onVerified, onBackToRegister }) {
  const [otpDigits, setOtpDigits] = useState(["", "", "", "", "", ""]);
  const [timeLeft, setTimeLeft] = useState(300);
  const [resendCooldown, setResendCooldown] = useState(0);
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const inputsRef = useRef([]);

  useEffect(() => {
    if (timeLeft > 0) {
      const timer = setInterval(() => {
        setTimeLeft((prev) => Math.max(prev - 1, 0));
      }, 1000);
      return () => clearInterval(timer);
    }
  }, [timeLeft]);

  useEffect(() => {
    if (resendCooldown > 0) {
      const cooldown = setTimeout(() => {
        setResendCooldown(resendCooldown - 1);
      }, 1000);
      return () => clearTimeout(cooldown);
    }
  }, [resendCooldown]);

  const handleChange = (index, value) => {
    if (!/^\d?$/.test(value)) return;

    const newOtp = [...otpDigits];
    newOtp[index] = value;
    setOtpDigits(newOtp);

    if (value && index < 5) {
      inputsRef.current[index + 1]?.focus();
    }

    if (newOtp.every((digit) => digit !== "")) {
      handleVerify(newOtp.join(""));
    }
  };

  const handleKeyDown = (index, e) => {
    if (e.key === "Backspace" && !otpDigits[index] && index > 0) {
      inputsRef.current[index - 1]?.focus();
    }
  };

  const handleVerify = async (code) => {
    console.log('🔐 Verifying OTP:', code);
    setLoading(true);

    try {
      const response = await fetch("http://localhost:5000/verify-otp", {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          "Accept": "application/json"
        },
        body: JSON.stringify({ email, otp: code }),
      });

      const data = await response.json();

      if (data.success) {
        toast.success("✅ " + data.message);
        if (onVerified) {
          onVerified(data.user);
        }
      } else {
        toast.error("❌ " + (data.message || "Invalid OTP"));
        setOtpDigits(["", "", "", "", "", ""]);
        inputsRef.current[0]?.focus();
      }

    } catch (error) {
      console.error("❌ Verify error:", error);
      toast.error("❌ Server error. Please try again.");
      setOtpDigits(["", "", "", "", "", ""]);
      inputsRef.current[0]?.focus();
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    setResending(true);
    try {
      const response = await fetch("http://localhost:5000/resend-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      const data = await response.json();

      if (data.success) {
        toast.success("✅ " + data.message);
        setTimeLeft(300);
        setResendCooldown(30);
        setOtpDigits(["", "", "", "", "", ""]);
        inputsRef.current[0]?.focus();
      } else {
        toast.error("❌ " + (data.message || "Failed to resend OTP"));
      }
    } catch (error) {
      toast.error("❌ Failed to resend OTP");
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="register-page">
      <div className="bg-decoration">
        <div className="floating-shape shape-1"></div>
        <div className="floating-shape shape-2"></div>
        <div className="floating-shape shape-3"></div>
        <div className="floating-shape shape-4"></div>
      </div>

      <div className="register-container">
        <div className="register-card">
          {/* Header */}
          <div className="register-header">
            <div className="icon-wrapper">
              <FaEnvelope className="register-icon" />
            </div>
            <h1 className="register-title">Verify Your Email</h1>
            <p className="register-subtitle">
              We sent a 6-digit code to<br />
              <strong style={{ color: 'var(--primary)' }}>{email}</strong>
            </p>
          </div>

          {/* OTP Input */}
          <div className="otp-inputs">
            {otpDigits.map((digit, index) => (
              <input
                key={index}
                ref={(el) => (inputsRef.current[index] = el)}
                type="text"
                maxLength="1"
                value={digit}
                onChange={(e) => handleChange(index, e.target.value)}
                onKeyDown={(e) => handleKeyDown(index, e)}
                disabled={loading || timeLeft === 0}
                className="otp-input"
              />
            ))}
          </div>

          {/* Timer */}
          <div className="timer-section">
            <FaClock className="timer-icon" />
            <span className={`timer ${timeLeft <= 60 ? 'urgent' : ''}`}>
              {Math.floor(timeLeft / 60)}:{String(timeLeft % 60).padStart(2, '0')}
            </span>
          </div>

          {/* Buttons */}
          <div className="otp-actions">
            <button
              onClick={() => handleVerify(otpDigits.join(""))}
              disabled={loading || timeLeft === 0 || otpDigits.some(digit => !digit)}
              className="register-btn"
            >
              {loading ? (
                <>
                  <FaSpinner className="spinner" />
                  Verifying...
                </>
              ) : (
                <>
                  <FaShieldAlt />
                  Verify Code
                </>
              )}
            </button>

            <button
              onClick={handleResend}
              disabled={resending || resendCooldown > 0}
              className="secondary-btn"
            >
              {resending ? (
                <>
                  <FaSpinner className="spinner" />
                  Sending...
                </>
              ) : resendCooldown > 0 ? (
                `Resend in ${resendCooldown}s`
              ) : (
                "Resend Code"
              )}
            </button>

            <button
              onClick={onBackToRegister}
              disabled={loading || resending}
              className="back-btn"
            >
              <FaArrowLeft />
              Back to Registration
            </button>
          </div>

          {/* Help */}
          <div className="help-section">
            <div className="help-item">
              <span>📧</span>
              <span>Check spam folder</span>
            </div>
            <div className="help-item">
              <span>⏱️</span>
              <span>Code expires in 5 minutes</span>
            </div>
            <div className="help-item">
              <span>🔒</span>
              <span>Keep code secure</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default OtpVerification;
