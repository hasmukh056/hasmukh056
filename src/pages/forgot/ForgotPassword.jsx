import React, { useState, useEffect } from "react";
import { toast } from "react-toastify";
import "../login/AuthForm.css";
import { 
    FaEnvelope, FaLock, FaKey, FaSpinner, 
    FaArrowLeft, FaArrowRight, FaTimes 
} from 'react-icons/fa';

function ForgotPassword({ setView, onBackToLogin }) {
    const [step, setStep] = useState(1);
    const [formData, setFormData] = useState({
        email: "",
        otp: "",
        newPassword: ""
    });
    const [loading, setLoading] = useState(false);
    const [otpTimer, setOtpTimer] = useState(300);
    const [canResendOtp, setCanResendOtp] = useState(false);

    // ✅ Fixed useEffect (removed React. prefix)
    useEffect(() => {
        let timer;
        if (step === 2 && otpTimer > 0) {
            timer = setInterval(() => {
                setOtpTimer(prev => {
                    if (prev <= 1) {
                        setCanResendOtp(true);
                        return 0;
                    }
                    return prev - 1;
                });
            }, 1000);
        }
        return () => clearInterval(timer);
    }, [step, otpTimer]);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleBackToLogin = () => {
        if (onBackToLogin) {
            onBackToLogin();
        } else if (setView) {
            setView(false);
        }
    };

    const formatTime = (seconds) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    };

    const requestOtp = async (e) => {
        e.preventDefault();
        
        if (!formData.email.trim()) {
            toast.error("❌ Please enter your email");
            return;
        }
        
        if (!/\S+@\S+\.\S+/.test(formData.email)) {
            toast.error("❌ Please enter a valid email");
            return;
        }

        setLoading(true);
        try {
            const response = await fetch("http://localhost:5000/forgot-password", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email: formData.email.trim() }),
            });

            const data = await response.json();
            
            if (response.ok && data.success) {
                toast.success("✅ OTP sent to your email!");
                setStep(2);
                setOtpTimer(300);
                setCanResendOtp(false);
            } else {
                toast.error("❌ " + (data.message || "Failed to send OTP"));
            }
        } catch (error) {
            console.error("Forgot password error:", error);
            toast.error("❌ Server error. Please check if backend is running.");
        } finally {
            setLoading(false);
        }
    };

    const resendOtp = async () => {
        if (!canResendOtp) return;
        
        setLoading(true);
        try {
            const response = await fetch("http://localhost:5000/forgot-password", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email: formData.email.trim() }),
            });

            const data = await response.json();
            
            if (response.ok && data.success) {
                toast.success("✅ New OTP sent!");
                setOtpTimer(300);
                setCanResendOtp(false);
            } else {
                toast.error("❌ " + (data.message || "Failed to resend OTP"));
            }
        } catch (error) {
            toast.error("❌ Server error. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    const resetPassword = async (e) => {
        e.preventDefault();
        
        if (!formData.otp.trim() || !formData.newPassword) {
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
                    email: formData.email.trim(),
                    otp: formData.otp.trim(),
                    newPassword: formData.newPassword
                }),
            });

            const data = await response.json();
            
            if (response.ok && data.success) {
                toast.success("🎉 Password reset successful!");
                setTimeout(() => {
                    handleBackToLogin();
                }, 2000);
            } else {
                toast.error("❌ " + (data.message || "Failed to reset password"));
                
                if (data.message && data.message.includes("expired")) {
                    setStep(1);
                    setFormData({ ...formData, otp: "", newPassword: "" });
                }
            }
        } catch (error) {
            console.error("Reset password error:", error);
            toast.error("❌ Server error. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="login-page">
            <div className="bg-decoration">
                <div className="floating-shape shape-1"></div>
                <div className="floating-shape shape-2"></div>
                <div className="floating-shape shape-3"></div>
                <div className="floating-shape shape-4"></div>
            </div>

            <div className="login-container">
                <div className="login-card">
                    <button className="close-btn" onClick={handleBackToLogin}>
                        <FaTimes />
                    </button>

                    <div className="login-header">
                        <div className="icon-wrapper">
                            <FaKey className="login-icon" />
                        </div>
                        <h2 className="login-title">Reset Password</h2>
                        <p className="login-subtitle">
                            {step === 1 && "Enter your email to receive reset instructions"}
                            {step === 2 && `OTP sent to ${formData.email}`}
                        </p>
                    </div>

                    <form className="login-form" onSubmit={step === 1 ? requestOtp : resetPassword}>
                        {step === 1 && (
                            <div className="input-group">
                                <FaEnvelope className="input-icon" />
                                <input
                                    type="email"
                                    name="email"
                                    placeholder="Enter your email"
                                    value={formData.email}
                                    onChange={handleChange}
                                    disabled={loading}
                                    required
                                />
                            </div>
                        )}

                        {step === 2 && (
                            <>
                                <div className="input-group">
                                    <FaKey className="input-icon" />
                                    <input
                                        type="text"
                                        name="otp"
                                        placeholder="Enter 6-digit OTP"
                                        value={formData.otp}
                                        onChange={handleChange}
                                        disabled={loading}
                                        maxLength={6}
                                        required
                                    />
                                </div>

                                <div className="input-group">
                                    <FaLock className="input-icon" />
                                    <input
                                        type="password"
                                        name="newPassword"
                                        placeholder="Enter new password"
                                        value={formData.newPassword}
                                        onChange={handleChange}
                                        disabled={loading}
                                        required
                                    />
                                </div>

                                <div style={{ textAlign: 'center', marginBottom: '16px' }}>
                                    {otpTimer > 0 ? (
                                        <p style={{ color: '#666', fontSize: '14px' }}>
                                            OTP expires in: <strong>{formatTime(otpTimer)}</strong>
                                        </p>
                                    ) : (
                                        <button
                                            type="button"
                                            onClick={resendOtp}
                                            disabled={loading || !canResendOtp}
                                            style={{
                                                background: 'none',
                                                border: 'none',
                                                color: '#667eea',
                                                textDecoration: 'underline',
                                                cursor: 'pointer',
                                                fontSize: '14px'
                                            }}
                                        >
                                            Resend OTP
                                        </button>
                                    )}
                                </div>
                            </>
                        )}

                        <button type="submit" className="login-btn" disabled={loading}>
                            {loading ? (
                                <>
                                    <FaSpinner className="spinner" />
                                    Processing...
                                </>
                            ) : (
                                <>
                                    {step === 1 ? 'Send OTP' : 'Reset Password'}
                                    <FaArrowRight className="arrow" />
                                </>
                            )}
                        </button>
                    </form>

                    <div className="auth-switch">
                        <button className="switch-btn" onClick={handleBackToLogin} disabled={loading}>
                            <FaArrowLeft style={{ marginRight: '8px' }} />
                            Back to Login
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default ForgotPassword;
