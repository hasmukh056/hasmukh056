import React, { useState, useEffect } from "react";
import axios from "axios";
import io from "socket.io-client";
import {
  Box, Typography, Paper, Table, TableBody, TableCell, TableContainer, 
  TableHead, TableRow, CircularProgress, Alert, Drawer, List, ListItem, 
  ListItemIcon, ListItemText, AppBar, Toolbar, CssBaseline, Divider, 
  Button, Dialog, DialogTitle, DialogContent, DialogActions, TextField, 
  IconButton, Chip, Card, CardContent, Grid, Avatar, Badge
} from '@mui/material';
import {
  People as PeopleIcon, Dashboard as DashboardIcon, Settings as SettingsIcon,
  ExitToApp as LogoutIcon, Edit as EditIcon, Delete as DeleteIcon,
  Close as CloseIcon, PersonAdd as PersonAddIcon, Circle as CircleIcon,
  Refresh as RefreshIcon, Assessment as AssessmentIcon
} from "@mui/icons-material";

// ✅ FIXED: Import Analytics Component
import AdminAnalytics from "../../components/AdminAnalytics";

const drawerWidth = 240;

function AdminDashboard({ onLogout }) {
  // Get admin info from localStorage
  const [adminInfo] = useState(() => {
    const admin = JSON.parse(localStorage.getItem('admin') || '{}');
    return {
      name: admin.name || "Admin User",
      email: admin.email || "admin@gmail.com"
    };
  });

  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [selectedMenu, setSelectedMenu] = useState("dashboard");

  // ✅ Live Users State
  const [liveUsersCount, setLiveUsersCount] = useState(0);
  const [liveUsers, setLiveUsers] = useState([]);
  const [socket, setSocket] = useState(null);
  const [connectionStatus, setConnectionStatus] = useState('Connecting...');

  // Modal States
  const [editDialog, setEditDialog] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [editForm, setEditForm] = useState({ name: "", surname: "", email: "" });
  const [deleteDialog, setDeleteDialog] = useState(false);
  const [deletingUser, setDeletingUser] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  // ✅ Socket.io setup with proper event handling
  useEffect(() => {
    console.log('🔌 Admin connecting to Socket.io...');
    const newSocket = io('http://localhost:5000', {
      transports: ['websocket', 'polling'],
      autoConnect: true,
      forceNew: true,
      timeout: 20000,
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 1000
    });

    setSocket(newSocket);

    newSocket.on('connect', () => {
      console.log('✅ Admin connected to server:', newSocket.id);
      setConnectionStatus('Connected');
      
      // ✅ Emit admin-online event
      newSocket.emit('admin-online', {
        userId: adminInfo.email,
        email: adminInfo.email,
        name: adminInfo.name,
        role: 'admin',
        socketId: newSocket.id,
        connectedAt: new Date().toISOString()
      });
    });

    newSocket.on('disconnect', (reason) => {
      console.log('❌ Admin disconnected from server:', reason);
      setConnectionStatus('Disconnected');
    });

    newSocket.on('connect_error', (error) => {
      console.error('❌ Admin connection error:', error);
      setConnectionStatus('Connection Error');
    });

    // ✅ Listen for live users updates
    newSocket.on('users-online-update', (data) => {
      console.log('📊 Live users update received:', data);
      setLiveUsersCount(data.totalOnlineUsers || 0);
      setLiveUsers(data.onlineUsers || []);
    });

    return () => {
      console.log('🧹 Admin cleaning up socket connection');
      if (newSocket.connected) {
        newSocket.emit('admin-offline', {
          userId: adminInfo.email,
          email: adminInfo.email
        });
        newSocket.disconnect();
      }
      newSocket.removeAllListeners();
    };
  }, []);

  // ✅ Fetch users function with better error handling
  const fetchUsers = async () => {
    setLoading(true);
    setError("");
    try {
      console.log('🔄 Fetching users from:', "http://localhost:5000/users");
      const response = await axios.get("http://localhost:5000/users", { 
        timeout: 10000,
        headers: {
          'Content-Type': 'application/json'
        }
      });
      
      console.log('📊 Response status:', response.status);
      console.log('📊 Response data:', response.data);
      
      if (response.data.success) {
        setUsers(response.data.users || []);
        console.log('✅ Users fetched successfully:', response.data.users?.length || 0);
      } else {
        setError("Failed to fetch users: " + response.data.message);
        console.error('❌ Backend error:', response.data.message);
      }
    } catch (err) {
      console.error("❌ Network error:", err);
      if (err.code === 'ECONNABORTED') {
        setError("❌ Request timeout - check if backend server is running on port 5000");
      } else if (err.response) {
        setError(`❌ Server error: ${err.response.status} - ${err.response.data?.message || err.message}`);
      } else if (err.request) {
        setError("❌ Cannot reach server - check if backend is running on port 5000");
      } else {
        setError("❌ Request failed: " + err.message);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  // ✅ Handle Logout with socket cleanup
  const handleLogout = () => {
    if (socket) {
      socket.emit('admin-offline', {
        userId: adminInfo.email,
        email: adminInfo.email
      });
      socket.close();
    }
    if (onLogout) {
      onLogout();
    }
    localStorage.removeItem('admin');
    window.location.href = '/';
  };

  // ✅ Get online status for user
  const getUserOnlineStatus = (userEmail) => {
    return liveUsers.some(liveUser => liveUser.email === userEmail);
  };

  // ✅ Format online time
  const getOnlineTime = (userEmail) => {
    const liveUser = liveUsers.find(user => user.email === userEmail);
    if (liveUser && liveUser.connectedAt) {
      const connectedTime = new Date(liveUser.connectedAt);
      const now = new Date();
      const diffMinutes = Math.floor((now - connectedTime) / (1000 * 60));
      return diffMinutes < 1 ? 'Just now' : `${diffMinutes}m ago`;
    }
    return 'Offline';
  };

  // Handle Edit User
  const handleEditUser = (user) => {
    setEditingUser(user);
    setEditForm({
      name: user.name || "",
      surname: user.surname || "",
      email: user.email || ""
    });
    setEditDialog(true);
  };

  // Handle Update User
  const handleUpdateUser = async () => {
    if (!editingUser) return;
    setLoading(true);
    try {
      const response = await axios.put(`http://localhost:5000/users/${editingUser._id}`, editForm);
      if (response.data.success) {
        setUsers(users.map(user => 
          user._id === editingUser._id ? { ...user, ...editForm } : user
        ));
        setEditDialog(false);
        setEditingUser(null);
        setError("");
        alert("✅ User updated successfully!");
      } else {
        setError("Failed to update user: " + response.data.message);
      }
    } catch (err) {
      console.error("Error updating user:", err);
      setError("❌ " + (err.response?.data?.message || err.message || "Failed to update user"));
    } finally {
      setLoading(false);
    }
  };

  // Handle Delete User
  const handleDeleteUser = (user) => {
    setDeletingUser(user);
    setDeleteDialog(true);
  };

  // Confirm Delete User
  const confirmDeleteUser = async () => {
    if (!deletingUser) return;
    setDeleteLoading(true);
    try {
      const response = await axios.delete(`http://localhost:5000/users/${deletingUser._id}`);
      if (response.data.success) {
        setUsers(users.filter(user => user._id !== deletingUser._id));
        setDeleteDialog(false);
        setDeletingUser(null);
        setError("");
        alert("✅ User deleted successfully!");
      } else {
        setError("Failed to delete user: " + response.data.message);
      }
    } catch (err) {
      console.error("Error deleting user:", err);
      setError("❌ " + (err.response?.data?.message || err.message || "Failed to delete user"));
    } finally {
      setDeleteLoading(false);
    }
  };

  const handleMenuClick = (menuItem) => {
    setSelectedMenu(menuItem);
    if (menuItem === "manage-users") {
      fetchUsers();
    }
  };

  // ✅ Sidebar content
  const drawer = (
    <div>
      <Toolbar>
        <Typography variant="h6" noWrap component="div">
          Admin Panel
        </Typography>
      </Toolbar>
      <Divider />
      <List>
        <ListItem 
          onClick={() => handleMenuClick("dashboard")} 
          selected={selectedMenu === "dashboard"} 
          sx={{ cursor: 'pointer' }}
        >
          <ListItemIcon><DashboardIcon /></ListItemIcon>
          <ListItemText primary="Dashboard" />
        </ListItem>
        
        {/* ✅ Analytics Menu Item */}
        <ListItem 
          onClick={() => handleMenuClick("analytics")} 
          selected={selectedMenu === "analytics"} 
          sx={{ cursor: 'pointer' }}
        >
          <ListItemIcon><AssessmentIcon /></ListItemIcon>
          <ListItemText primary="Analytics" />
        </ListItem>
        
        <ListItem 
          onClick={() => handleMenuClick("manage-users")} 
          selected={selectedMenu === "manage-users"} 
          sx={{ cursor: 'pointer' }}
        >
          <ListItemIcon>
            <Badge badgeContent={liveUsersCount} color="success">
              <PeopleIcon />
            </Badge>
          </ListItemIcon>
          <ListItemText primary="Manage Users" />
        </ListItem>
        <ListItem 
          onClick={() => handleMenuClick("settings")} 
          selected={selectedMenu === "settings"} 
          sx={{ cursor: 'pointer' }}
        >
          <ListItemIcon><SettingsIcon /></ListItemIcon>
          <ListItemText primary="Settings" />
        </ListItem>
      </List>
      <Divider />
      <List>
        <ListItem onClick={handleLogout} sx={{ cursor: 'pointer' }}>
          <ListItemIcon><LogoutIcon /></ListItemIcon>
          <ListItemText primary="Logout" />
        </ListItem>
      </List>
    </div>
  );

  return (
    <Box sx={{ display: 'flex' }}>
      <CssBaseline />
      
      {/* App Bar */}
      <AppBar position="fixed" sx={{ width: `calc(100% - ${drawerWidth}px)`, ml: `${drawerWidth}px` }}>
        <Toolbar>
          <Typography variant="h6" noWrap component="div" sx={{ flexGrow: 1 }}>
            Welcome, {adminInfo.name}
          </Typography>
          
          {/* Connection Status */}
          <Chip 
            icon={<CircleIcon />} 
            label={connectionStatus}
            color={connectionStatus === 'Connected' ? 'success' : 'error'}
            size="small"
            sx={{ mr: 2 }}
          />
          
          {/* Live Users Count */}
          <Badge badgeContent={liveUsersCount} color="success">
            <PeopleIcon />
          </Badge>
        </Toolbar>
      </AppBar>

      {/* Sidebar */}
      <Drawer
        sx={{
          width: drawerWidth,
          flexShrink: 0,
          '& .MuiDrawer-paper': {
            width: drawerWidth,
            boxSizing: 'border-box',
          },
        }}
        variant="permanent"
        anchor="left"
      >
        {drawer}
      </Drawer>

      {/* Main Content */}
      <Box component="main" sx={{ flexGrow: 1, bgcolor: 'background.default', p: 3 }}>
        <Toolbar />

        {/* ✅ Analytics Content */}
        {selectedMenu === "analytics" && (
          <AdminAnalytics 
            users={users}
            liveUsers={liveUsers}
            liveUsersCount={liveUsersCount}
          />
        )}

        {/* Dashboard Content */}
        {selectedMenu === "dashboard" && (
          <Grid container spacing={3}>
            {/* ✅ Fixed Grid with new v2 syntax */}
            <Grid size={{ xs: 12, md: 4 }}>
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    📊 Live Users
                  </Typography>
                  <Typography variant="h3" color="success.main">
                    {liveUsersCount}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Users currently online
                  </Typography>
                </CardContent>
              </Card>
            </Grid>

            <Grid size={{ xs: 12, md: 4 }}>
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    👥 Total Users
                  </Typography>
                  <Typography variant="h3" color="primary.main">
                    {users.length}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Registered users
                  </Typography>
                </CardContent>
              </Card>
            </Grid>

            <Grid size={{ xs: 12, md: 4 }}>
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    🔗 Server Status
                  </Typography>
                  <Chip 
                    label={connectionStatus}
                    color={connectionStatus === 'Connected' ? 'success' : 'error'}
                    variant="outlined"
                  />
                  <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                    Socket.io connection
                  </Typography>
                </CardContent>
              </Card>
            </Grid>

            <Grid size={12}>
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    🟢 Currently Online Users
                  </Typography>
                  {liveUsers.length > 0 ? (
                    <List>
                      {liveUsers.map((user, index) => (
                        <ListItem key={index}>
                          <Avatar sx={{ bgcolor: 'success.main', mr: 2 }}>
                            {user.name ? user.name.charAt(0).toUpperCase() : '?'}
                          </Avatar>
                          <ListItemText
                            primary={user.name || user.email}
                            secondary={`${user.email} • ${getOnlineTime(user.email)}`}
                          />
                          <Chip 
                            icon={<CircleIcon />} 
                            label="Online" 
                            color="success" 
                            size="small" 
                          />
                        </ListItem>
                      ))}
                    </List>
                  ) : (
                    <Typography color="text.secondary">
                      No users currently online
                    </Typography>
                  )}
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        )}

        {/* Manage Users Content */}
        {selectedMenu === "manage-users" && (
          <Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}>
              <Typography variant="h4">Manage Users</Typography>
              <Button
                variant="contained"
                startIcon={<RefreshIcon />}
                onClick={fetchUsers}
              >
                Refresh
              </Button>
            </Box>

            {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

            {loading ? (
              <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
                <CircularProgress />
                <Typography sx={{ ml: 2 }}>Loading users...</Typography>
              </Box>
            ) : (
              <TableContainer component={Paper}>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>Name</TableCell>
                      <TableCell>Email</TableCell>
                      <TableCell>Status</TableCell>
                      <TableCell>Joined</TableCell>
                      <TableCell>Actions</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {users.length > 0 ? users.map((user) => (
                      <TableRow key={user._id}>
                        <TableCell>
                          <Box sx={{ display: 'flex', alignItems: 'center' }}>
                            <Avatar sx={{ mr: 2 }}>
                              {user.name ? user.name.charAt(0).toUpperCase() : '?'}
                            </Avatar>
                            {user.name} {user.surname}
                          </Box>
                        </TableCell>
                        <TableCell>{user.email}</TableCell>
                        <TableCell>
                          <Chip
                            icon={<CircleIcon />}
                            label={getUserOnlineStatus(user.email) ? "Online" : "Offline"}
                            color={getUserOnlineStatus(user.email) ? "success" : "default"}
                            size="small"
                          />
                        </TableCell>
                        <TableCell>
                          {new Date(user.createdAt).toLocaleDateString()}
                        </TableCell>
                        <TableCell>
                          <IconButton onClick={() => handleEditUser(user)} color="primary">
                            <EditIcon />
                          </IconButton>
                          <IconButton onClick={() => handleDeleteUser(user)} color="error">
                            <DeleteIcon />
                          </IconButton>
                        </TableCell>
                      </TableRow>
                    )) : (
                      <TableRow>
                        <TableCell colSpan={5} align="center">
                          <Typography variant="h6" color="text.secondary">
                            No users found
                          </Typography>
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </TableContainer>
            )}
          </Box>
        )}

        {/* Settings Content */}
        {selectedMenu === "settings" && (
          <Box>
            <Typography variant="h4" gutterBottom>Settings</Typography>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>Admin Information</Typography>
                <Typography>Name: {adminInfo.name}</Typography>
                <Typography>Email: {adminInfo.email}</Typography>
                <Typography>Connection: {connectionStatus}</Typography>
                <Typography>Live Users: {liveUsersCount}</Typography>
              </CardContent>
            </Card>
          </Box>
        )}
      </Box>

      {/* Edit User Dialog */}
      <Dialog open={editDialog} onClose={() => setEditDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>
          Edit User
          <IconButton
            onClick={() => setEditDialog(false)}
            sx={{ position: 'absolute', right: 8, top: 8 }}
          >
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        <DialogContent>
          <TextField
            fullWidth
            label="First Name"
            value={editForm.name}
            onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
            margin="normal"
          />
          <TextField
            fullWidth
            label="Last Name"
            value={editForm.surname}
            onChange={(e) => setEditForm({ ...editForm, surname: e.target.value })}
            margin="normal"
          />
          <TextField
            fullWidth
            label="Email"
            value={editForm.email}
            onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
            margin="normal"
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setEditDialog(false)}>Cancel</Button>
          <Button onClick={handleUpdateUser} variant="contained">Update</Button>
        </DialogActions>
      </Dialog>

      {/* Delete User Dialog */}
      <Dialog open={deleteDialog} onClose={() => setDeleteDialog(false)}>
        <DialogTitle>Confirm Delete</DialogTitle>
        <DialogContent>
          <Typography>
            Are you sure you want to delete user "{deletingUser?.name} {deletingUser?.surname}"?
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialog(false)}>Cancel</Button>
          <Button 
            onClick={confirmDeleteUser} 
            color="error" 
            disabled={deleteLoading}
            startIcon={deleteLoading ? <CircularProgress size={16} /> : null}
          >
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

export default AdminDashboard;
