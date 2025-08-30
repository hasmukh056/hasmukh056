import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import {
  Container,
  Paper,
  TextField,
  Button,
  Typography,
  Box,
  Alert,
  CircularProgress,
  Divider
} from "@mui/material";

function AdminLogin({ onLoginSuccess }) {
  const navigate = useNavigate();
  const [email, setEmail] = useState("admin12@gmail.com");
  const [password, setPassword] = useState("admin123");
  const [message, setMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setMessage("🔄 Attempting login...");

    try {
      const res = await axios.post("http://localhost:5000/admin-login", {
        email: email.trim(),
        password: password.trim(),
      });

      if (res.data.success) {
        // ✅ Create admin user data with isAdmin flag
        const adminData = {
          ...res.data.admin,
          isAdmin: true,
          loginTime: new Date().toISOString()
        };

        setMessage("✅ Login successful! Redirecting...");
        
        // ✅ Use the passed onLoginSuccess function
        if (onLoginSuccess) {
          onLoginSuccess(adminData);
        } else {
          // Fallback if onLoginSuccess is not provided
          localStorage.setItem("user", JSON.stringify(adminData));
          navigate("/admin-dashboard", { replace: true });
        }
      } else {
        setMessage("❌ " + (res.data.message || "Login failed"));
      }
    } catch (err) {
      console.error("❌ LOGIN ERROR:", err);
      setMessage("❌ Login failed: " + (err.response?.data?.message || err.message));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Container maxWidth="sm" sx={{ mt: 8 }}>
      <Paper elevation={3} sx={{ p: 4 }}>
        <Typography variant="h4" align="center" gutterBottom>
          🔐 Admin Login
        </Typography>

        <Box component="form" onSubmit={handleSubmit} sx={{ mt: 2 }}>
          <TextField
            fullWidth
            label="Admin Email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            margin="normal"
            required
          />
          
          <TextField
            fullWidth
            label="Password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            margin="normal"
            required
          />

          <Button
            type="submit"
            fullWidth
            variant="contained"
            sx={{ mt: 3, mb: 2 }}
            disabled={isLoading}
          >
            {isLoading ? <CircularProgress size={24} /> : "Login as Admin"}
          </Button>
        </Box>

        {message && (
          <Alert 
            severity={message.includes("✅") ? "success" : message.includes("🔄") ? "info" : "error"}
            sx={{ mt: 2 }}
          >
            {message}
          </Alert>
        )}

        <Box sx={{ mt: 2, p: 2, bgcolor: '#f0f7ff', borderRadius: 1 }}>
          <Typography variant="body2">
            <strong>Default Admin Credentials:</strong><br />
            Email: admin12@gmail.com<br />
            Password: admin123
          </Typography>
        </Box>
      </Paper>
    </Container>
  );
}

export default AdminLogin;
