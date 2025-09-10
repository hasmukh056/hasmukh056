const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const bcrypt = require("bcrypt");
const http = require("http");
const socketIo = require("socket.io");
const nodemailer = require("nodemailer");
const crypto = require("crypto");
require("dotenv").config();

const app = express();
const server = http.createServer(app);

// ✅ SOCKET.IO CONFIGURATION
const io = socketIo(server, {
  cors: {
    origin: [
      "http://localhost:3000",
      "http://localhost:5173",
      "http://127.0.0.1:3000",
      "http://127.0.0.1:5173"
    ],
    methods: ["GET", "POST", "PUT", "DELETE"],
    credentials: true
  },
  transports: ['polling', 'websocket'],
  allowUpgrades: true,
  pingTimeout: 60000,
  pingInterval: 25000
});

// ✅ CORS MIDDLEWARE
app.use(cors({
  origin: [
    "http://localhost:3000",
    "http://localhost:5173",
    "http://127.0.0.1:3000",
    "http://127.0.0.1:5173"
  ],
  credentials: true,
  methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization", "Accept", "Origin", "X-Requested-With"]
}));

app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// ✅ REQUEST LOGGING
app.use((req, res, next) => {
  console.log(`📝 ${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

// ✅ MONGODB CONNECTION
const connectDB = async () => {
  try {
    console.log('🔄 Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGODB_URI || "mongodb://localhost:27017/resumeBuilder", {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log("✅ MongoDB connected successfully");
  } catch (error) {
    console.error("❌ MongoDB connection error:", error.message);
    process.exit(1);
  }
};

connectDB();

// ✅ FIXED EMAIL CONFIGURATION
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER || 'your-email@gmail.com',
    pass: process.env.EMAIL_PASS || 'your-app-password'
  }
});

// Test email configuration
transporter.verify((error, success) => {
  if (error) {
    console.error('❌ Email configuration error:', error);
    console.log('💡 Please configure EMAIL_USER and EMAIL_PASS in .env file');
  } else {
    console.log('✅ Email service is ready');
  }
});

// ✅ DATABASE MODELS
const adminSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true, minlength: 6 },
  name: { type: String, default: "Admin User" },
  role: { type: String, default: "admin" },
  createdAt: { type: Date, default: Date.now },
  lastLogin: { type: Date },
  isActive: { type: Boolean, default: true }
});

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  surname: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true, minlength: 6 },
  createdAt: { type: Date, default: Date.now },
  lastActive: { type: Date, default: Date.now },
  isActive: { type: Boolean, default: true },
  isVerified: { type: Boolean, default: false }, // Changed to false for OTP verification
  resumeData: {
    personal: {
      firstName: String,
      lastName: String,
      phone: String,
      city: String,
      country: String,
      pinCode: String,
      website: String,
      linkedIn: String,
      github: String,
      address: String,
      additionalLinks: [{ label: String, url: String }],
      photo: String
    },
    education: {
      school: String,
      location: String,
      degree: String,
      field: String,
      month: String,
      year: String
    },
    experience: {
      company: String,
      position: String,
      location: String,
      startDate: String,
      endDate: String,
      description: String
    },
    projects: [{
      title: String,
      description: String,
      techStack: String,
      link: String
    }],
    achievements: [String],
    skills: [String]
  }
});

// ✅ OTP SCHEMA
const otpSchema = new mongoose.Schema({
  email: { type: String, required: true },
  otp: { type: String, required: true },
  createdAt: { type: Date, default: Date.now, expires: 300 },
  used: { type: Boolean, default: false }
});

const Admin = mongoose.model("Admin", adminSchema);
const User = mongoose.model("User", userSchema);
const OTP = mongoose.model("OTP", otpSchema);

// ✅ VALIDATION FUNCTIONS
const validateEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

const validatePassword = (password) => {
  return password && password.length >= 6;
};

// ✅ GENERATE OTP FUNCTION
const generateOTP = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

// ✅ SEND EMAIL FUNCTION
const sendOTPEmail = async (email, otp) => {
  const mailOptions = {
    from: process.env.EMAIL_USER || 'noreply@resumebuilder.com',
    to: email,
    subject: '🔐 Resume Builder - Email Verification',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f9f9f9;">
        <div style="background-color: white; padding: 30px; border-radius: 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1);">
          <div style="text-align: center; margin-bottom: 30px;">
            <h1 style="color: #4facfe; margin: 0;">📋 Resume Builder</h1>
            <h2 style="color: #333; margin: 10px 0;">Email Verification</h2>
          </div>
          
          <p style="color: #666; font-size: 16px; line-height: 1.5;">
            Hello! Thank you for registering with Resume Builder. Please use the following OTP to verify your email address:
          </p>
          
          <div style="background-color: #f8f9fa; padding: 20px; border-radius: 8px; text-align: center; margin: 20px 0;">
            <div style="font-size: 32px; font-weight: bold; color: #4facfe; letter-spacing: 5px;">
              ${otp}
            </div>
          </div>
          
          <p style="color: #666; font-size: 14px;">
            <strong>Important:</strong>
            <br>• This OTP is valid for 5 minutes only
            <br>• Do not share this OTP with anyone
            <br>• If you didn't request this, please ignore this email
          </p>
          
          <div style="border-top: 1px solid #eee; padding-top: 20px; margin-top: 20px; text-align: center;">
            <p style="color: #999; font-size: 12px;">
              This is an automated email from Resume Builder. Please do not reply.
            </p>
          </div>
        </div>
      </div>
    `
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    console.log('✅ OTP email sent:', info.messageId);
    return true;
  } catch (error) {
    console.error('❌ Failed to send OTP email:', error);
    return false;
  }
};

// ✅ ONLINE USERS TRACKING
const onlineUsers = new Map();
const onlineAdmins = new Map();

// ✅ SOCKET.IO IMPLEMENTATION
io.on('connection', (socket) => {
  console.log('✅ New client connected:', socket.id);
  
  socket.emit('connection-success', {
    socketId: socket.id,
    message: 'Connected successfully to server',
    timestamp: new Date().toISOString()
  });

  socket.on('disconnect', (reason) => {
    console.log(`👋 Client disconnected: ${socket.id}`);
  });
});

// ✅ API ROUTES

// Health Check
app.get('/health', (req, res) => {
  res.json({
    status: 'OK',
    message: 'Server is running',
    database: mongoose.connection.readyState === 1 ? 'Connected' : 'Disconnected',
    email: transporter ? 'Configured' : 'Not Configured',
    timestamp: new Date().toISOString()
  });
});

// Add these routes to your index.js file

// ✅ FORGOT PASSWORD ROUTE
app.post("/forgot-password", async (req, res) => {
  try {
    const { email } = req.body;
    
    if (!email || !validateEmail(email)) {
      return res.status(400).json({ 
        success: false, 
        message: "Please provide a valid email address" 
      });
    }

    // Check if user exists
    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      return res.status(404).json({ 
        success: false, 
        message: "No account found with this email address" 
      });
    }

    // Generate OTP
    const otp = generateOTP();
    
    // Save OTP to database
    await OTP.deleteMany({ email: email.toLowerCase() }); // Remove old OTPs
    const newOTP = new OTP({
      email: email.toLowerCase(),
      otp: otp
    });
    await newOTP.save();

    // Send OTP email
    await sendOTPEmail(email, otp);
    console.log(`🔐 OTP sent to ${email}: ${otp}`); // For testing

    res.json({ 
      success: true, 
      message: "OTP sent to your email address" 
    });

  } catch (error) {
    console.error("Forgot password error:", error);
    res.status(500).json({ 
      success: false, 
      message: "Server error. Please try again." 
    });
  }
});

// ✅ RESET PASSWORD ROUTE
app.post("/reset-password", async (req, res) => {
  try {
    const { email, otp, newPassword } = req.body;

    if (!email || !otp || !newPassword) {
      return res.status(400).json({ 
        success: false, 
        message: "Please provide all required fields" 
      });
    }

    if (!validatePassword(newPassword)) {
      return res.status(400).json({ 
        success: false, 
        message: "Password must be at least 6 characters long" 
      });
    }

    // Verify OTP
    const validOTP = await OTP.findOne({ 
      email: email.toLowerCase(), 
      otp: otp,
      used: false 
    });

    if (!validOTP) {
      return res.status(400).json({ 
        success: false, 
        message: "Invalid or expired OTP" 
      });
    }

    // Update password
    const hashedPassword = await bcrypt.hash(newPassword, 12);
    await User.findOneAndUpdate(
      { email: email.toLowerCase() },
      { password: hashedPassword }
    );

    // Mark OTP as used
    validOTP.used = true;
    await validOTP.save();

    res.json({ 
      success: true, 
      message: "Password reset successful" 
    });

  } catch (error) {
    console.error("Reset password error:", error);
    res.status(500).json({ 
      success: false, 
      message: "Server error. Please try again." 
    });
  }
});

// ✅ USER REGISTRATION WITH OTP
app.post('/register', async (req, res) => {
  try {
    const { name, surname, email, password } = req.body;
    console.log('📝 Registration attempt:', { name, surname, email });

    // Validation
    if (!name || !surname || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "All fields are required"
      });
    }

    if (!validateEmail(email)) {
      return res.status(400).json({
        success: false,
        message: "Invalid email format"
      });
    }

    if (!validatePassword(password)) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 6 characters long"
      });
    }

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "User already exists with this email"
      });
    }

    // Generate OTP
    const otp = generateOTP();
    console.log('🔐 Generated OTP for', email, ':', otp);

    // Save OTP to database
    await OTP.findOneAndDelete({ email }); // Remove any existing OTP
    const otpRecord = new OTP({ email, otp });
    await otpRecord.save();

    // Hash password and create user (but don't verify yet)
    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = new User({
      name,
      surname,
      email,
      password: hashedPassword,
      isVerified: false
    });
    
    await newUser.save();

    // Send OTP email
    const emailSent = await sendOTPEmail(email, otp);
    
    if (!emailSent) {
      // If email sending fails, still allow registration but log error
      console.log('⚠️ Email not sent but user created. OTP:', otp);
    }

    console.log('✅ User registered, OTP generated:', email);
    res.status(201).json({
      success: true,
      message: emailSent ? 
        "Registration successful! Please check your email for OTP verification." :
        "Registration successful! Use this OTP for testing: " + otp,
      email: email
    });

  } catch (error) {
    console.error("❌ Registration error:", error);
    res.status(500).json({
      success: false,
      message: "Server error. Please try again."
    });
  }
});

// ✅ VERIFY OTP
app.post('/verify-otp', async (req, res) => {
  try {
    const { email, otp } = req.body;
    console.log('🔐 OTP verification attempt:', { email, otp });

    if (!email || !otp) {
      return res.status(400).json({
        success: false,
        message: "Email and OTP are required"
      });
    }

    // Find OTP record
    const otpRecord = await OTP.findOne({ email, otp, used: false });
    if (!otpRecord) {
      return res.status(400).json({
        success: false,
        message: "Invalid or expired OTP"
      });
    }

    // Find user
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found"
      });
    }

    // Mark user as verified
    user.isVerified = true;
    await user.save();

    // Mark OTP as used
    otpRecord.used = true;
    await otpRecord.save();

    console.log('✅ Email verified successfully:', email);
    res.status(200).json({
      success: true,
      message: "Email verified successfully! You can now login.",
      user: {
        _id: user._id,
        name: user.name,
        surname: user.surname,
        email: user.email,
        isVerified: user.isVerified
      }
    });

  } catch (error) {
    console.error("❌ OTP verification error:", error);
    res.status(500).json({
      success: false,
      message: "Server error. Please try again."
    });
  }
});

// ✅ RESEND OTP
app.post('/resend-otp', async (req, res) => {
  try {
    const { email } = req.body;
    console.log('🔄 Resend OTP request:', email);

    if (!email) {
      return res.status(400).json({
        success: false,
        message: "Email is required"
      });
    }

    // Check if user exists
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found"
      });
    }

    if (user.isVerified) {
      return res.status(400).json({
        success: false,
        message: "Email is already verified"
      });
    }

    // Generate new OTP
    const otp = generateOTP();
    console.log('🔐 New OTP for', email, ':', otp);

    // Delete old OTP and save new one
    await OTP.findOneAndDelete({ email });
    const otpRecord = new OTP({ email, otp });
    await otpRecord.save();

    // Send OTP email
    const emailSent = await sendOTPEmail(email, otp);

    console.log('✅ OTP resent:', email);
    res.status(200).json({
      success: true,
      message: emailSent ? 
        "OTP resent to your email" :
        "OTP generated for testing: " + otp
    });

  } catch (error) {
    console.error("❌ Resend OTP error:", error);
    res.status(500).json({
      success: false,
      message: "Server error. Please try again."
    });
  }
});

// ✅ USER LOGIN (Updated to check verification)
app.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    console.log('🔐 Login attempt:', { email });

    // Validation
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required"
      });
    }

    if (!validateEmail(email)) {
      return res.status(400).json({
        success: false,
        message: "Invalid email format"
      });
    }

    // Find user
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid credentials"
      });
    }

    // Check if email is verified
    if (!user.isVerified) {
      return res.status(401).json({
        success: false,
        message: "Please verify your email before logging in",
        requiresVerification: true
      });
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: "Invalid credentials"
      });
    }

    // Update last active
    await User.findByIdAndUpdate(user._id, { lastActive: new Date() });

    console.log('✅ User login successful:', email);
    res.status(200).json({
      success: true,
      message: "Login successful",
      user: {
        _id: user._id,
        name: user.name,
        surname: user.surname,
        email: user.email,
        isVerified: user.isVerified,
        createdAt: user.createdAt,
        lastActive: user.lastActive,
        resumeData: user.resumeData || {}
      }
    });

  } catch (error) {
    console.error("❌ Login error:", error);
    res.status(500).json({
      success: false,
      message: "Server error. Please try again."
    });
  }
});

// ✅ ADMIN LOGIN
app.post('/admin-login', async (req, res) => {
  try {
    const { email, password } = req.body;
    console.log('🔑 Admin login attempt:', { email });

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required"
      });
    }

    let admin = await Admin.findOne({ email });

    if (!admin && email === 'admin12@gmail.com') {
      const hashedPassword = await bcrypt.hash('admin123', 10);
      admin = new Admin({
        email: 'admin12@gmail.com',
        password: hashedPassword,
        name: 'Admin User',
        role: 'admin'
      });
      await admin.save();
      console.log('✅ Default admin created');
    }

    if (!admin) {
      return res.status(401).json({
        success: false,
        message: "Invalid admin credentials"
      });
    }

    const isPasswordValid = await bcrypt.compare(password, admin.password);
    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: "Invalid admin credentials"
      });
    }

    await Admin.findByIdAndUpdate(admin._id, { lastLogin: new Date() });

    console.log('✅ Admin login successful:', email);
    res.status(200).json({
      success: true,
      message: "Admin login successful",
      admin: {
        _id: admin._id,
        name: admin.name,
        email: admin.email,
        role: admin.role
      }
    });

  } catch (error) {
    console.error("❌ Admin login error:", error);
    res.status(500).json({
      success: false,
      message: "Server error. Please try again."
    });
  }
});

// ✅ SAVE RESUME DATA
app.post('/save-resume', async (req, res) => {
  try {
    const { userId, resumeData } = req.body;
    
    const updatedUser = await User.findByIdAndUpdate(
      userId,
      { resumeData, lastActive: new Date() },
      { new: true, select: '-password' }
    );

    if (!updatedUser) {
      return res.status(404).json({
        success: false,
        message: "User not found"
      });
    }

    res.status(200).json({
      success: true,
      message: "Resume data saved successfully",
      user: updatedUser
    });

  } catch (error) {
    console.error("❌ Save resume error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to save resume data"
    });
  }
});

// ✅ GET USERS
app.get('/users', async (req, res) => {
  try {
    const users = await User.find({}, { password: 0 }).sort({ createdAt: -1 });
    res.status(200).json({
      success: true,
      users: users,
      totalUsers: users.length
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch users"
    });
  }
});

// ✅ CREATE TEST USER (for development)
app.post('/create-test-user', async (req, res) => {
  try {
    const existingUser = await User.findOne({ email: 'test@gmail.com' });
    if (existingUser) {
      return res.json({ 
        success: false, 
        message: 'Test user already exists',
        credentials: { email: 'test@gmail.com', password: 'password123' }
      });
    }

    const hashedPassword = await bcrypt.hash('password123', 10);
    const testUser = new User({
      name: 'Test',
      surname: 'User',
      email: 'test@gmail.com',
      password: hashedPassword,
      isVerified: true // Pre-verified for testing
    });
    
    await testUser.save();
    res.json({ 
      success: true, 
      message: 'Test user created successfully',
      credentials: { email: 'test@gmail.com', password: 'password123' }
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Root route
app.get('/', (req, res) => {
  res.send(`
    <h1>🚀 Resume Builder API</h1>
    <div style="font-family: monospace; background: #f0f0f0; padding: 20px; border-radius: 8px;">
      <h2>Server Status: Running ✅</h2>
      <p><strong>Database:</strong> ${mongoose.connection.readyState === 1 ? 'Connected ✅' : 'Disconnected ❌'}</p>
      <p><strong>Email Service:</strong> ${transporter ? 'Ready ✅' : 'Not Configured ❌'}</p>
      
      <h3>📋 Available Routes:</h3>
      <ul>
        <li>GET /health - Health check</li>
        <li>POST /register - User registration with OTP</li>
        <li>POST /verify-otp - Verify OTP</li>
        <li>POST /resend-otp - Resend OTP</li>
        <li>POST /login - User login</li>
        <li>POST /admin-login - Admin login</li>
        <li>POST /save-resume - Save resume data</li>
        <li>GET /users - Get all users</li>
        <li>POST /create-test-user - Create test user</li>
      </ul>
      
      <h3>🔑 Default Credentials:</h3>
      <p><strong>Admin:</strong> admin12@gmail.com / admin123</p>
      <p><strong>Test User:</strong> test@gmail.com / password123</p>
      <p><a href="/create-test-user">Create Test User</a></p>
      
      <h3>📧 Email Configuration:</h3>
      <p>Configure EMAIL_USER and EMAIL_PASS in .env file for OTP functionality</p>
      <p>For testing without email: OTP will be displayed in console logs</p>
    </div>
  `);
});

// Error handling
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route ${req.originalUrl} not found`
  });
});

app.use((err, req, res, next) => {
  console.error('❌ Server error:', err);
  res.status(500).json({
    success: false,
    message: 'Internal server error'
  });
});

// Start server
const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
  console.log(`✅ Server running on port ${PORT}`);
  console.log(`🌐 Health Check: http://localhost:${PORT}/health`);
  console.log(`🔑 Admin: admin12@gmail.com / admin123`);
  console.log(`🧪 Create Test User: http://localhost:${PORT}/create-test-user`);
  console.log(`📧 ${process.env.EMAIL_USER ? 'Email configured ✅' : 'Configure email in .env for OTP ⚠️'}`);
});

