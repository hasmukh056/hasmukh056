import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  AppBar, Toolbar, Typography, Button, IconButton, Menu, MenuItem, Avatar,
  Box, Chip, Divider, ListItemIcon, ListItemText, Badge, Container,
  useScrollTrigger, Slide, alpha, List, ListItemButton, Drawer
} from '@mui/material';
import {
  Home as HomeIcon, Login as LoginIcon, Dashboard as DashboardIcon,
  Person as PersonIcon, Settings as SettingsIcon, ExitToApp as LogoutIcon,
  AdminPanelSettings as AdminIcon, AccountCircle as AccountIcon,
  Menu as MenuIcon, Description as ResumeIcon, Star as StarIcon,
  Brightness4 as DarkModeIcon, Brightness7 as LightModeIcon,
} from '@mui/icons-material';
import { motion } from 'framer-motion';

// Hide navbar on scroll down and show on scroll up
function HideOnScroll({ children }) {
  const trigger = useScrollTrigger();
  return (
    <Slide appear={false} direction="down" in={!trigger}>
      {children}
    </Slide>
  );
}

function Navbar() {
  const [user, setUser] = useState(null);
  const [admin, setAdmin] = useState(null);
  const [anchorEl, setAnchorEl] = useState(null);
  const [mobileMenuAnchor, setMobileMenuAnchor] = useState(null);
  const [darkMode, setDarkMode] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  // Update user/admin state on location change
  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    const storedAdmin = localStorage.getItem('admin');
    
    if (storedUser) {
      try {
        setUser(JSON.parse(storedUser));
        setAdmin(null);
      } catch {
        localStorage.removeItem('user');
        setUser(null);
      }
    } else if (storedAdmin) {
      try {
        setAdmin(JSON.parse(storedAdmin));
        setUser(null);
      } catch {
        localStorage.removeItem('admin');
        setAdmin(null);
      }
    } else {
      setUser(null);
      setAdmin(null);
    }
    
    setAnchorEl(null);
    setMobileMenuAnchor(null);
  }, [location]);

  const handleUserMenuClick = (event) => setAnchorEl(event.currentTarget);
  const handleUserMenuClose = () => setAnchorEl(null);
  const handleMobileMenuClick = (event) => setMobileMenuAnchor(event.currentTarget);
  const handleMobileMenuClose = () => setMobileMenuAnchor(null);

  const handleLogout = () => {
    const currentUser = user || admin;
    
    // ✅ Emit offline event before logout
    if (currentUser && window.currentSocket) {
      const eventType = admin ? 'admin-offline' : 'user-offline';
      window.currentSocket.emit(eventType, {
        userId: currentUser._id,
        email: currentUser.email
      });
      
      console.log('📡 User going offline:', currentUser.email);
      
      // Close socket connection
      window.currentSocket.close();
      window.currentSocket = null;
      window.currentUserData = null;
    }

    if (user) localStorage.removeItem('user');
    if (admin) localStorage.removeItem('admin');
    setUser(null);
    setAdmin(null);
    handleUserMenuClose();
    handleMobileMenuClose();
    navigate('/');
  };

  const toggleDarkMode = () => {
    setDarkMode(!darkMode);
  };

  const isActive = (path) => location.pathname === path;
  const currentUser = user || admin;
  const isAdmin = Boolean(admin);

  const getUserInitials = () => {
    if (!currentUser) return 'U';
    const name = currentUser.name || currentUser.email;
    return name.charAt(0).toUpperCase();
  };

  const getUserDisplayName = () => {
    if (!currentUser) return 'User';
    return currentUser.name || currentUser.email.split('@')[0];
  };

  return (
    <HideOnScroll>
      <AppBar
        position="fixed"
        sx={{
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          backdropFilter: 'blur(20px)',
          boxShadow: '0 8px 32px 0 rgba(31, 38, 135, 0.37)',
        }}
      >
        <Container maxWidth="xl">
          <Toolbar disableGutters>
            {/* Logo and Brand */}
            <Box
              component={motion.div}
              whileHover={{ scale: 1.05 }}
              sx={{ display: 'flex', alignItems: 'center', cursor: 'pointer', mr: 4 }}
              onClick={() => navigate('/')}
            >
              <ResumeIcon sx={{ mr: 1, fontSize: 32, color: 'white' }} />
              <Typography
                variant="h5"
                sx={{
                  fontFamily: '"Poppins", sans-serif',
                  fontWeight: 'bold',
                  color: 'white',
                  textShadow: '0 2px 10px rgba(0,0,0,0.3)',
                }}
              >
                ResumeBuilder Pro
              </Typography>
            </Box>

            {/* Desktop Navigation */}
            <Box sx={{ flexGrow: 1, display: { xs: 'none', md: 'flex' }, gap: 2 }}>
              <Button
                onClick={() => navigate('/')}
                startIcon={<HomeIcon />}
                sx={{
                  color: 'white',
                  backgroundColor: isActive('/') ? 'rgba(255,255,255,0.25)' : 'transparent',
                  borderRadius: '25px',
                  px: 3,
                  py: 1,
                  fontWeight: 'bold',
                  border: '1px solid rgba(255,255,255,0.2)',
                  backdropFilter: 'blur(10px)',
                  textTransform: 'none',
                  '&:hover': {
                    backgroundColor: 'rgba(255,255,255,0.2)',
                    boxShadow: '0 4px 15px rgba(255,255,255,0.2)',
                    transform: 'translateY(-2px)',
                  },
                }}
              >
                Home
              </Button>

              <Button
                sx={{
                  color: 'white',
                  borderRadius: '25px',
                  px: 3,
                  py: 1,
                  fontWeight: 'bold',
                  border: '1px solid rgba(255,255,255,0.2)',
                  backdropFilter: 'blur(10px)',
                  textTransform: 'none',
                  '&:hover': {
                    backgroundColor: 'rgba(255,255,255,0.2)',
                    boxShadow: '0 4px 15px rgba(255,255,255,0.2)',
                    transform: 'translateY(-2px)',
                  },
                }}
              >
                Features
              </Button>

              {currentUser ? (
                <Button
                  onClick={() => navigate(isAdmin ? '/admin/dashboard' : '/dashboard')}
                  startIcon={isAdmin ? <AdminIcon /> : <DashboardIcon />}
                  sx={{
                    color: 'white',
                    backgroundColor: isActive(isAdmin ? '/admin/dashboard' : '/dashboard')
                      ? 'rgba(255,255,255,0.25)'
                      : 'transparent',
                    borderRadius: '25px',
                    px: 3,
                    py: 1,
                    fontWeight: 'bold',
                    border: '1px solid rgba(255,255,255,0.2)',
                    backdropFilter: 'blur(10px)',
                    textTransform: 'none',
                    '&:hover': {
                      backgroundColor: 'rgba(255,255,255,0.2)',
                      boxShadow: '0 4px 15px rgba(255,255,255,0.2)',
                      transform: 'translateY(-2px)',
                    },
                  }}
                >
                  {isAdmin ? 'Admin Panel' : 'Dashboard'}
                </Button>
              ) : (
                <>
                  <Button
                    onClick={() => navigate('/login')}
                    startIcon={<LoginIcon />}
                    sx={{
                      color: 'white',
                      backgroundColor: isActive('/login') ? 'rgba(255,255,255,0.25)' : 'transparent',
                      borderRadius: '25px',
                      px: 3,
                      py: 1,
                      fontWeight: 'bold',
                      border: '1px solid rgba(255,255,255,0.2)',
                      backdropFilter: 'blur(10px)',
                      textTransform: 'none',
                      '&:hover': {
                        backgroundColor: 'rgba(255,255,255,0.2)',
                        boxShadow: '0 4px 15px rgba(255,255,255,0.2)',
                        transform: 'translateY(-2px)',
                      },
                    }}
                  >
                    Login
                  </Button>

                  <Button
                    onClick={() => navigate('/register')}
                    variant="contained"
                    sx={{
                      backgroundColor: 'rgba(255,255,255,0.25)',
                      color: 'white',
                      borderRadius: '25px',
                      px: 3,
                      py: 1,
                      fontWeight: 'bold',
                      border: '1px solid rgba(255,255,255,0.3)',
                      backdropFilter: 'blur(10px)',
                      boxShadow: '0 4px 15px rgba(0,0,0,0.1)',
                      textTransform: 'none',
                      '&:hover': {
                        backgroundColor: 'rgba(255,255,255,0.35)',
                        boxShadow: '0 6px 20px rgba(0,0,0,0.15)',
                        transform: 'translateY(-2px)',
                      },
                    }}
                  >
                    Get Started
                  </Button>
                </>
              )}
            </Box>

            {/* User Profile Section */}
            {currentUser && (
              <Box sx={{ display: { xs: 'none', md: 'flex' }, alignItems: 'center', gap: 2 }}>
                <IconButton onClick={handleUserMenuClick}>
                  <Avatar sx={{ bgcolor: 'rgba(255,255,255,0.2)', color: 'white' }}>
                    {getUserInitials()}
                  </Avatar>
                </IconButton>
              </Box>
            )}

            {/* Dark Mode Toggle */}
            <IconButton onClick={toggleDarkMode} sx={{ color: 'white', ml: 1 }}>
              {darkMode ? <LightModeIcon /> : <DarkModeIcon />}
            </IconButton>

            {/* Mobile Menu Button */}
            <IconButton
              onClick={handleMobileMenuClick}
              sx={{ display: { xs: 'flex', md: 'none' }, color: 'white', ml: 1 }}
            >
              <MenuIcon />
            </IconButton>
          </Toolbar>
        </Container>

        {/* User Profile Dropdown Menu - ✅ Fixed Fragment Issue */}
        <Menu
          anchorEl={anchorEl}
          open={Boolean(anchorEl)}
          onClose={handleUserMenuClose}
          PaperProps={{
            sx: {
              mt: 1,
              minWidth: 250,
              background: 'rgba(255, 255, 255, 0.95)',
              backdropFilter: 'blur(20px)',
              borderRadius: 2,
              border: '1px solid rgba(255, 255, 255, 0.2)',
            },
          }}
        >
          {/* ✅ User Info Header */}
          <MenuItem disabled>
            <Box>
              <Typography variant="subtitle1" fontWeight="bold">
                {getUserDisplayName()}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {currentUser?.email}
              </Typography>
            </Box>
          </MenuItem>
          <Divider />

          {/* ✅ Profile Link */}
          <MenuItem onClick={() => { handleUserMenuClose(); navigate('/profile'); }}>
            <ListItemIcon><PersonIcon /></ListItemIcon>
            <ListItemText primary="Profile" />
          </MenuItem>

          {/* ✅ Settings Link */}
          <MenuItem onClick={() => { handleUserMenuClose(); navigate('/settings'); }}>
            <ListItemIcon><SettingsIcon /></ListItemIcon>
            <ListItemText primary="Settings" />
          </MenuItem>

          <Divider />

          {/* ✅ Logout */}
          <MenuItem onClick={handleLogout}>
            <ListItemIcon><LogoutIcon /></ListItemIcon>
            <ListItemText primary="Logout" />
          </MenuItem>
        </Menu>

        {/* Mobile Navigation Menu - ✅ Fixed with ListItemButton */}
        <Drawer
          anchor="right"
          open={Boolean(mobileMenuAnchor)}
          onClose={handleMobileMenuClose}
          PaperProps={{
            sx: {
              width: 280,
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              color: 'white',
            },
          }}
        >
          <List sx={{ pt: 4 }}>
            {/* ✅ Home */}
            <ListItemButton onClick={() => { handleMobileMenuClose(); navigate('/'); }}>
              <ListItemIcon><HomeIcon sx={{ color: 'white' }} /></ListItemIcon>
              <ListItemText primary="Home" />
            </ListItemButton>

            {/* ✅ Features */}
            <ListItemButton>
              <ListItemIcon><StarIcon sx={{ color: 'white' }} /></ListItemIcon>
              <ListItemText primary="Features" />
            </ListItemButton>

            {/* ✅ Conditional Content as Array */}
            {currentUser ? [
              // Dashboard
              <ListItemButton
                key="dashboard"
                onClick={() => {
                  handleMobileMenuClose();
                  navigate(isAdmin ? '/admin/dashboard' : '/dashboard');
                }}
              >
                <ListItemIcon>
                  {isAdmin ? <AdminIcon sx={{ color: 'white' }} /> : <DashboardIcon sx={{ color: 'white' }} />}
                </ListItemIcon>
                <ListItemText primary={isAdmin ? 'Admin Panel' : 'Dashboard'} />
              </ListItemButton>,

              // Profile
              <ListItemButton key="profile" onClick={() => { handleMobileMenuClose(); navigate('/profile'); }}>
                <ListItemIcon><PersonIcon sx={{ color: 'white' }} /></ListItemIcon>
                <ListItemText primary="Profile" />
              </ListItemButton>,

              // Settings
              <ListItemButton key="settings" onClick={() => { handleMobileMenuClose(); navigate('/settings'); }}>
                <ListItemIcon><SettingsIcon sx={{ color: 'white' }} /></ListItemIcon>
                <ListItemText primary="Settings" />
              </ListItemButton>,

              // Logout
              <ListItemButton key="logout" onClick={handleLogout}>
                <ListItemIcon><LogoutIcon sx={{ color: 'white' }} /></ListItemIcon>
                <ListItemText primary="Logout" />
              </ListItemButton>
            ] : [
              // Login
              <ListItemButton key="login" onClick={() => { handleMobileMenuClose(); navigate('/login'); }}>
                <ListItemIcon><LoginIcon sx={{ color: 'white' }} /></ListItemIcon>
                <ListItemText primary="Login" />
              </ListItemButton>,

              // Register
              <ListItemButton key="register" onClick={() => { handleMobileMenuClose(); navigate('/register'); }}>
                <ListItemIcon><PersonIcon sx={{ color: 'white' }} /></ListItemIcon>
                <ListItemText primary="Register" />
              </ListItemButton>
            ]}
          </List>
        </Drawer>
      </AppBar>
    </HideOnScroll>
  );
}

export default Navbar;
