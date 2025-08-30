const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const bcrypt = require("bcrypt");
const http = require('http');
const socketIo = require('socket.io');

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: "http://localhost:3000",
    methods: ["GET", "POST"],
    credentials: true
  }
});

// ✅ Enhanced Middleware
app.use(cors({
  origin: "http://localhost:3000",
  credentials: true,
  methods: ["GET", "POST", "PUT", "DELETE"],
  allowedHeaders: ["Content-Type", "Authorization"]
}));
app.use(express.json());

// ✅ MongoDB connection with better error handling
mongoose
  .connect("mongodb://localhost:27017/resumeBuilder")
  .then(() => console.log("✅ MongoDB connected"))
  .catch((err) => console.error("❌ MongoDB connection error", err));

// ✅ Enhanced Models
const adminSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  name: { type: String, default: "Admin User" },
  createdAt: { type: Date, default: Date.now },
  lastLogin: { type: Date }
});

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  surname: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  createdAt: { type: Date, default: Date.now },
  lastActive: { type: Date, default: Date.now }
});

const Admin = mongoose.model("Admin", adminSchema);
const User = mongoose.model("User", userSchema);

// ✅ ENHANCED ONLINE USERS TRACKING
const onlineUsers = new Map(); // userId -> user info
const onlineAdmins = new Map(); // adminId -> admin info

// ✅ Analytics Data Storage (in-memory for now, can be moved to database)
let analyticsData = {
  dailyLogins: new Map(),
  userSessions: new Map(),
  pageViews: new Map(),
  loginAttempts: []
};

// ✅ SOCKET.IO IMPLEMENTATION - Real-time User Presence
io.on('connection', (socket) => {
  console.log('🔌 New socket connection:', socket.id);

  // ✅ User comes online
  socket.on('user-online', (userData) => {
    console.log('🟢 User online:', userData.email, 'Socket:', socket.id);
    
    const userInfo = {
      userId: userData.userId,
      email: userData.email,
      name: userData.name || userData.email.split('@')[0],
      role: 'user',
      socketId: socket.id,
      loginTime: new Date().toISOString(),
      connectedAt: new Date().toISOString()
    };
    
    onlineUsers.set(userData.userId, userInfo);
    
    // Track daily login
    const today = new Date().toDateString();
    if (!analyticsData.dailyLogins.has(today)) {
      analyticsData.dailyLogins.set(today, new Set());
    }
    analyticsData.dailyLogins.get(today).add(userData.email);
    
    // ✅ Broadcast to all clients (including admins)
    io.emit('users-online-update', {
      totalOnlineUsers: onlineUsers.size,
      onlineUsers: Array.from(onlineUsers.values()),
      totalOnlineAdmins: onlineAdmins.size,
      onlineAdmins: Array.from(onlineAdmins.values())
    });
    
    console.log(`👥 Total online users: ${onlineUsers.size}`);
  });

  // ✅ Admin comes online
  socket.on('admin-online', (adminData) => {
    console.log('🔑 Admin online:', adminData.email, 'Socket:', socket.id);
    
    const adminInfo = {
      userId: adminData.userId,
      email: adminData.email,
      name: adminData.name || 'Admin',
      role: 'admin',
      socketId: socket.id,
      loginTime: new Date().toISOString(),
      connectedAt: new Date().toISOString()
    };
    
    onlineAdmins.set(adminData.userId, adminInfo);
    
    // ✅ Broadcast updated count
    io.emit('users-online-update', {
      totalOnlineUsers: onlineUsers.size,
      onlineUsers: Array.from(onlineUsers.values()),
      totalOnlineAdmins: onlineAdmins.size,
      onlineAdmins: Array.from(onlineAdmins.values())
    });
    
    console.log(`👮 Total online admins: ${onlineAdmins.size}`);
  });

  // ✅ User goes offline manually
  socket.on('user-offline', (userData) => {
    console.log('🔴 User offline:', userData.email);
    onlineUsers.delete(userData.userId);
    
    // ✅ Broadcast updated count
    io.emit('users-online-update', {
      totalOnlineUsers: onlineUsers.size,
      onlineUsers: Array.from(onlineUsers.values()),
      totalOnlineAdmins: onlineAdmins.size,
      onlineAdmins: Array.from(onlineAdmins.values())
    });
  });

  // ✅ Admin goes offline manually
  socket.on('admin-offline', (adminData) => {
    console.log('🔴 Admin offline:', adminData.email);
    onlineAdmins.delete(adminData.userId);
    
    // ✅ Broadcast updated count
    io.emit('users-online-update', {
      totalOnlineUsers: onlineUsers.size,
      onlineUsers: Array.from(onlineUsers.values()),
      totalOnlineAdmins: onlineAdmins.size,
      onlineAdmins: Array.from(onlineAdmins.values())
    });
  });

  // ✅ Track page views
  socket.on('page-view', (data) => {
    const { userId, page, timestamp } = data;
    if (!analyticsData.pageViews.has(page)) {
      analyticsData.pageViews.set(page, []);
    }
    analyticsData.pageViews.get(page).push({ userId, timestamp });
  });

  // ✅ Handle disconnect (when browser closes, page refresh, etc.)
  socket.on('disconnect', () => {
    console.log('👋 Socket disconnected:', socket.id);
    
    let userRemoved = false;
    
    // Remove user by socket ID
    for (const [userId, userInfo] of onlineUsers.entries()) {
      if (userInfo.socketId === socket.id) {
        onlineUsers.delete(userId);
        console.log('🔴 User auto-offline:', userInfo.email);
        userRemoved = true;
        break;
      }
    }
    
    // Remove admin by socket ID
    for (const [adminId, adminInfo] of onlineAdmins.entries()) {
      if (adminInfo.socketId === socket.id) {
        onlineAdmins.delete(adminId);
        console.log('🔴 Admin auto-offline:', adminInfo.email);
        userRemoved = true;
        break;
      }
    }
    
    // ✅ Broadcast updated count if user was removed
    if (userRemoved) {
      io.emit('users-online-update', {
        totalOnlineUsers: onlineUsers.size,
        onlineUsers: Array.from(onlineUsers.values()),
        totalOnlineAdmins: onlineAdmins.size,
        onlineAdmins: Array.from(onlineAdmins.values())
      });
    }
  });

  // ✅ Send current online status to newly connected client
  socket.emit('users-online-update', {
    totalOnlineUsers: onlineUsers.size,
    onlineUsers: Array.from(onlineUsers.values()),
    totalOnlineAdmins: onlineAdmins.size,
    onlineAdmins: Array.from(onlineAdmins.values())
  });
});

// ✅ API ROUTES

// Home route
app.get("/", (req, res) => {
  res.send(`
    <h1>✅ Resume Builder Server</h1>
    <p>🌐 Socket.io enabled for real-time user tracking</p>
    <p>👥 Online Users: ${onlineUsers.size}</p>
    <p>👮 Online Admins: ${onlineAdmins.size}</p>
    <hr>
    <h3>Available Endpoints:</h3>
    <ul>
      <li>POST /admin-login - Admin login</li>
      <li>POST /login - User login</li>
      <li>POST /register - User registration</li>
      <li>GET /users - Get all users</li>
      <li>GET /analytics - Get analytics data</li>
      <li>GET /reset-admin - Reset admin credentials</li>
    </ul>
  `);
});

// ✅ Admin Login Route - Enhanced (FIXED ENDPOINT)
app.post("/admin-login", async (req, res) => {
  const { email, password } = req.body;
  console.log("🔐 Admin login attempt:", email);

  try {
    // Track login attempt
    analyticsData.loginAttempts.push({
      email,
      type: 'admin',
      timestamp: new Date(),
      success: false // Will update if successful
    });

    const admin = await Admin.findOne({ email: email });
    if (!admin) {
      return res.status(401).json({
        success: false,
        message: `No admin found with email: ${email}`
      });
    }

    const isPasswordValid = await bcrypt.compare(password, admin.password);
    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: "Invalid credentials"
      });
    }

    // Update successful login
    admin.lastLogin = new Date();
    await admin.save();

    // Update analytics
    const lastAttempt = analyticsData.loginAttempts[analyticsData.loginAttempts.length - 1];
    if (lastAttempt && lastAttempt.email === email) {
      lastAttempt.success = true;
    }

    return res.json({
      success: true,
      admin: {
        _id: admin._id,
        email: admin.email,
        name: admin.name,
        lastLogin: admin.lastLogin
      },
      message: "Admin login successful"
    });
  } catch (err) {
    console.error("❌ Admin login error:", err);
    return res.status(500).json({
      success: false,
      message: "Database error: " + err.message
    });
  }
});

// ✅ User Login Route - Enhanced
app.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    
    // Track login attempt
    analyticsData.loginAttempts.push({
      email,
      type: 'user',
      timestamp: new Date(),
      success: false
    });

    const user = await User.findOne({ email });
    
    if (!user) {
      return res.json({ success: false, message: 'User not found' });
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return res.json({ success: false, message: 'Invalid credentials' });
    }

    // Update last active time
    user.lastActive = new Date();
    await user.save();

    // Update analytics
    const lastAttempt = analyticsData.loginAttempts[analyticsData.loginAttempts.length - 1];
    if (lastAttempt && lastAttempt.email === email) {
      lastAttempt.success = true;
    }

    res.json({
      success: true,
      message: 'Login successful',
      user: {
        _id: user._id,
        name: user.name,
        surname: user.surname,
        email: user.email,
        lastActive: user.lastActive
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.json({ success: false, message: 'Server error' });
  }
});

// ✅ User Registration Route - Enhanced
app.post("/register", async (req, res) => {
  try {
    const { name, surname, email, password } = req.body;
    
    // Validation
    if (!name || !surname || !email || !password) {
      return res.json({ success: false, message: 'All fields are required' });
    }

    const existingUser = await User.findOne({ email });
    
    if (existingUser) {
      return res.json({ success: false, message: 'User already exists with this email' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = new User({
      name,
      surname,
      email,
      password: hashedPassword
    });
    
    await newUser.save();
    console.log('✅ New user registered:', email);
    
    res.json({
      success: true,
      message: 'User registered successfully',
      user: {
        _id: newUser._id,
        name: newUser.name,
        surname: newUser.surname,
        email: newUser.email
      }
    });
  } catch (error) {
    console.error('Registration error:', error);
    
    if (error.code === 11000) {
      res.json({ success: false, message: 'Email already exists' });
    } else {
      res.json({ success: false, message: 'Server error during registration' });
    }
  }
});

// ✅ Get All Users Route - Enhanced with pagination
app.get("/users", async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 50;
    const skip = (page - 1) * limit;

    const users = await User.find({})
      .select('-password')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const totalUsers = await User.countDocuments();

    res.json({
      success: true,
      users: users,
      totalUsers: totalUsers,
      currentPage: page,
      totalPages: Math.ceil(totalUsers / limit),
      hasNextPage: page < Math.ceil(totalUsers / limit),
      hasPrevPage: page > 1
    });
  } catch (error) {
    console.error('Fetch users error:', error);
    res.json({ success: false, message: 'Server error while fetching users' });
  }
});

// ✅ UPDATE USER Route
app.put("/users/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const { name, surname, email } = req.body;

    const updatedUser = await User.findByIdAndUpdate(
      id,
      { name, surname, email },
      { new: true, runValidators: true }
    ).select('-password');

    if (!updatedUser) {
      return res.json({ success: false, message: 'User not found' });
    }

    res.json({
      success: true,
      message: 'User updated successfully',
      user: updatedUser
    });
  } catch (error) {
    console.error('Update user error:', error);
    res.json({ success: false, message: 'Server error while updating user' });
  }
});

// ✅ DELETE USER Route
app.delete("/users/:id", async (req, res) => {
  try {
    const { id } = req.params;

    const deletedUser = await User.findByIdAndDelete(id);

    if (!deletedUser) {
      return res.json({ success: false, message: 'User not found' });
    }

    // Remove from online users if they were online
    onlineUsers.delete(id);

    // Broadcast updated online count
    io.emit('users-online-update', {
      totalOnlineUsers: onlineUsers.size,
      onlineUsers: Array.from(onlineUsers.values()),
      totalOnlineAdmins: onlineAdmins.size,
      onlineAdmins: Array.from(onlineAdmins.values())
    });

    res.json({
      success: true,
      message: 'User deleted successfully'
    });
  } catch (error) {
    console.error('Delete user error:', error);
    res.json({ success: false, message: 'Server error while deleting user' });
  }
});

// ✅ ANALYTICS ENDPOINT - New Feature
app.get("/analytics", async (req, res) => {
  try {
    const users = await User.find({}).select('-password').sort({ createdAt: -1 });
    
    // Calculate analytics metrics
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    const lastWeek = new Date(today);
    lastWeek.setDate(lastWeek.getDate() - 7);
    
    const todayUsers = users.filter(user => 
      new Date(user.createdAt).toDateString() === today.toDateString()
    ).length;
    
    const yesterdayUsers = users.filter(user => 
      new Date(user.createdAt).toDateString() === yesterday.toDateString()
    ).length;

    const weeklyUsers = users.filter(user => 
      new Date(user.createdAt) >= lastWeek
    ).length;
    
    // Convert Maps to Objects for JSON response
    const dailyLoginsObj = {};
    analyticsData.dailyLogins.forEach((users, date) => {
      dailyLoginsObj[date] = users.size;
    });
    
    const pageViewsObj = {};
    analyticsData.pageViews.forEach((views, page) => {
      pageViewsObj[page] = views.length;
    });
    
    res.json({
      success: true,
      data: {
        totalUsers: users.length,
        onlineUsers: onlineUsers.size,
        onlineAdmins: onlineAdmins.size,
        todayRegistrations: todayUsers,
        yesterdayRegistrations: yesterdayUsers,
        weeklyRegistrations: weeklyUsers,
        growthRate: yesterdayUsers > 0 ? ((todayUsers - yesterdayUsers) / yesterdayUsers * 100).toFixed(1) : 0,
        dailyLogins: dailyLoginsObj,
        pageViews: pageViewsObj,
        recentLoginAttempts: analyticsData.loginAttempts.slice(-10), // Last 10 attempts
        users: users
      }
    });
  } catch (error) {
    console.error('Analytics error:', error);
    res.json({ success: false, message: 'Server error while fetching analytics' });
  }
});

// ✅ ONLINE STATUS ENDPOINT
app.get("/online-status", (req, res) => {
  res.json({
    success: true,
    data: {
      totalOnlineUsers: onlineUsers.size,
      onlineUsers: Array.from(onlineUsers.values()),
      totalOnlineAdmins: onlineAdmins.size,
      onlineAdmins: Array.from(onlineAdmins.values())
    }
  });
});

// ✅ Admin management routes
app.get("/reset-admin", async (req, res) => {
  try {
    console.log("🔄 Resetting admin...");
    await Admin.deleteMany({});
    const hashedPassword = await bcrypt.hash("admin123", 10);
    const newAdmin = new Admin({
      email: "admin12@gmail.com",
      password: hashedPassword,
      name: "Admin User"
    });
    await newAdmin.save();
    console.log("✅ Admin reset complete:", newAdmin.email);
    res.send(`
      <h1>🔄 Admin Reset Successfully</h1>
      <p><strong>Email:</strong> admin12@gmail.com</p>
      <p><strong>Password:</strong> admin123</p>
      <p>You can now login to the admin panel.</p>
    `);
  } catch (err) {
    console.error("❌ Reset error:", err);
    res.status(500).send("❌ Reset failed: " + err.message);
  }
});

// ✅ List all admins (for debugging)
app.get("/list-admins", async (req, res) => {
  try {
    const admins = await Admin.find({}).select('-password');
    res.json({
      success: true,
      admins: admins,
      count: admins.length
    });
  } catch (err) {
    res.json({ success: false, message: 'Error fetching admins' });
  }
});

// ✅ Error handling middleware
app.use((err, req, res, next) => {
  console.error('❌ Server error:', err);
  res.status(500).json({
    success: false,
    message: 'Internal server error'
  });
});

// ✅ FIXED: 404 handler with proper wildcard syntax (fixes path-to-regexp error)
app.use('/*catchAll', (req, res) => {
  res.status(404).json({
    success: false,
    message: 'Endpoint not found',
    path: req.path
  });
});

// ✅ Start server
const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log("📋 Available routes:");
  console.log("  POST /admin-login - Admin login");
  console.log("  POST /login - User login");  
  console.log("  POST /register - User registration");
  console.log("  GET /users - Get all users (with pagination)");
  console.log("  PUT /users/:id - Update user");
  console.log("  DELETE /users/:id - Delete user");
  console.log("  GET /analytics - Get analytics data");
  console.log("  GET /online-status - Get online users status");
  console.log("  GET /reset-admin - Reset admin credentials");
  console.log("  GET /list-admins - List all admins");
  console.log("\n🔑 Default admin credentials:");
  console.log("  Email: admin12@gmail.com");
  console.log("  Password: admin123");
  console.log("\n🌐 Socket.io enabled for real-time user tracking");
  console.log(`👥 Online Users: ${onlineUsers.size}`);
  console.log(`👮 Online Admins: ${onlineAdmins.size}`);
});

// ✅ Graceful shutdown
process.on('SIGTERM', () => {
  console.log('🛑 SIGTERM received. Shutting down gracefully...');
  server.close(() => {
    console.log('✅ Process terminated');
  });
});

process.on('SIGINT', () => {
  console.log('🛑 SIGINT received. Shutting down gracefully...');
  server.close(() => {
    console.log('✅ Process terminated');
  });
});
