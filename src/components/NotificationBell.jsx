// components/NotificationBell.jsx
import React, { useState, useEffect } from 'react';
import {
  IconButton,
  Badge,
  Menu,
  MenuItem,
  Typography,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  Avatar,
  Divider,
  Box,
  Button,
  Chip
} from '@mui/material';
import {
  Notifications as NotificationsIcon,
  PersonAdd as PersonAddIcon,
  CloudDownload as DownloadIcon,
  Payment as PaymentIcon,
  Security as SecurityIcon,
  MarkEmailRead as MarkReadIcon,
  Clear as ClearIcon
} from '@mui/icons-material';

const NotificationBell = ({ socket }) => {
  const [anchorEl, setAnchorEl] = useState(null);
  const [notifications, setNotifications] = useState([
    {
      id: 1,
      type: 'user_registered',
      title: 'New User Registration',
      message: 'John Doe registered with email: john@example.com',
      timestamp: new Date().toISOString(),
      read: false,
      icon: <PersonAddIcon />,
      color: '#4caf50'
    },
    {
      id: 2,
      type: 'resume_downloaded',
      title: 'Resume Downloaded',
      message: 'Sarah Smith downloaded her resume template',
      timestamp: new Date(Date.now() - 300000).toISOString(),
      read: false,
      icon: <DownloadIcon />,
      color: '#2196f3'
    },
    {
      id: 3,
      type: 'payment_received',
      title: 'Payment Received',
      message: 'Premium subscription payment of $29.99 received',
      timestamp: new Date(Date.now() - 600000).toISOString(),
      read: true,
      icon: <PaymentIcon />,
      color: '#ff9800'
    },
    {
      id: 4,
      type: 'security_alert',
      title: 'Security Alert',
      message: 'Multiple failed login attempts detected',
      timestamp: new Date(Date.now() - 900000).toISOString(),
      read: false,
      icon: <SecurityIcon />,
      color: '#f44336'
    }
  ]);

  const unreadCount = notifications.filter(n => !n.read).length;

  // Socket.io real-time notifications
  useEffect(() => {
    if (socket) {
      const handleNewNotification = (notification) => {
        console.log('📢 New notification received:', notification);
        setNotifications(prev => [
          {
            ...notification,
            id: Date.now() + Math.random(),
            timestamp: new Date().toISOString(),
            read: false,
            icon: getIconForType(notification.type),
            color: getColorForType(notification.type)
          },
          ...prev
        ]);
      };

      socket.on('new-notification', handleNewNotification);
      socket.on('admin-notification', handleNewNotification);

      return () => {
        socket.off('new-notification', handleNewNotification);
        socket.off('admin-notification', handleNewNotification);
      };
    }
  }, [socket]);

  const getIconForType = (type) => {
    switch (type) {
      case 'user_registered': return <PersonAddIcon />;
      case 'resume_downloaded': return <DownloadIcon />;
      case 'payment_received': return <PaymentIcon />;
      case 'security_alert': return <SecurityIcon />;
      default: return <NotificationsIcon />;
    }
  };

  const getColorForType = (type) => {
    switch (type) {
      case 'user_registered': return '#4caf50';
      case 'resume_downloaded': return '#2196f3';
      case 'payment_received': return '#ff9800';
      case 'security_alert': return '#f44336';
      default: return '#9c27b0';
    }
  };

  const handleOpen = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const markAsRead = (id) => {
    setNotifications(prev =>
      prev.map(notif =>
        notif.id === id ? { ...notif, read: true } : notif
      )
    );
  };

  const markAllAsRead = () => {
    setNotifications(prev =>
      prev.map(notif => ({ ...notif, read: true }))
    );
  };

  const deleteNotification = (id) => {
    setNotifications(prev => prev.filter(notif => notif.id !== id));
  };

  const formatTime = (timestamp) => {
    const now = new Date();
    const time = new Date(timestamp);
    const diffInMinutes = Math.floor((now - time) / (1000 * 60));

    if (diffInMinutes < 1) return 'Just now';
    if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
    if (diffInMinutes < 1440) return `${Math.floor(diffInMinutes / 60)}h ago`;
    return `${Math.floor(diffInMinutes / 1440)}d ago`;
  };

  return (
    <>
      <IconButton
        color="inherit"
        onClick={handleOpen}
        sx={{
          mr: 2,
          '&:hover': {
            backgroundColor: 'rgba(255, 255, 255, 0.1)'
          }
        }}
        aria-label={`Notifications ${unreadCount > 0 ? `(${unreadCount} unread)` : ''}`}
      >
        <Badge
          badgeContent={unreadCount}
          color="error"
          sx={{
            '& .MuiBadge-badge': {
              fontSize: '0.75rem',
              height: '20px',
              minWidth: '20px',
              animation: unreadCount > 0 ? 'pulse 2s infinite' : 'none',
              '@keyframes pulse': {
                '0%': { transform: 'scale(1)', opacity: 1 },
                '50%': { transform: 'scale(1.2)', opacity: 0.8 },
                '100%': { transform: 'scale(1)', opacity: 1 }
              }
            }
          }}
        >
          <NotificationsIcon />
        </Badge>
      </IconButton>

      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleClose}
        PaperProps={{
          style: {
            maxHeight: '600px',
            width: '420px',
            marginTop: '8px'
          }
        }}
        transformOrigin={{ horizontal: 'right', vertical: 'top' }}
        anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
      >
        {/* Header */}
        <Box sx={{ 
          p: 2, 
          borderBottom: '1px solid #e0e0e0',
          bgcolor: '#f5f5f5',
          position: 'sticky',
          top: 0,
          zIndex: 1
        }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Typography variant="h6" sx={{ fontWeight: 'bold', color: '#333' }}>
              🔔 Notifications
            </Typography>
            <Chip
              label={`${unreadCount} unread`}
              size="small"
              color={unreadCount > 0 ? 'error' : 'default'}
              sx={{ fontSize: '0.75rem' }}
            />
          </Box>
          {unreadCount > 0 && (
            <Button
              size="small"
              onClick={markAllAsRead}
              startIcon={<MarkReadIcon />}
              sx={{ 
                mt: 1, 
                fontSize: '0.75rem',
                color: '#1976d2',
                '&:hover': {
                  bgcolor: 'rgba(25, 118, 210, 0.08)'
                }
              }}
            >
              Mark all as read
            </Button>
          )}
        </Box>

        {/* Notifications List */}
        <List sx={{ p: 0, maxHeight: '400px', overflow: 'auto' }}>
          {notifications.length === 0 ? (
            <ListItem>
              <ListItemText
                primary={
                  <Box sx={{ textAlign: 'center', py: 4 }}>
                    <NotificationsIcon sx={{ fontSize: 48, color: '#ccc', mb: 2 }} />
                    <Typography variant="h6" color="textSecondary">
                      No notifications
                    </Typography>
                    <Typography variant="body2" color="textSecondary">
                      You're all caught up! 🎉
                    </Typography>
                  </Box>
                }
              />
            </ListItem>
          ) : (
            notifications.map((notif, index) => (
              <React.Fragment key={notif.id}>
                <ListItem
                  sx={{
                    bgcolor: notif.read ? 'transparent' : 'rgba(25, 118, 210, 0.08)',
                    borderLeft: notif.read ? 'none' : `4px solid ${notif.color}`,
                    cursor: 'pointer',
                    py: 2,
                    '&:hover': {
                      bgcolor: notif.read 
                        ? 'rgba(0, 0, 0, 0.04)' 
                        : 'rgba(25, 118, 210, 0.12)'
                    },
                    transition: 'background-color 0.2s ease'
                  }}
                  onClick={() => markAsRead(notif.id)}
                >
                  <ListItemAvatar>
                    <Avatar
                      sx={{
                        bgcolor: notif.color,
                        width: 40,
                        height: 40
                      }}
                    >
                      {notif.icon}
                    </Avatar>
                  </ListItemAvatar>
                  <ListItemText
                    primary={
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
                        <Typography 
                          variant="subtitle2" 
                          sx={{ 
                            fontWeight: notif.read ? 'normal' : 'bold',
                            color: notif.read ? 'text.secondary' : 'text.primary'
                          }}
                        >
                          {notif.title}
                        </Typography>
                        {!notif.read && (
                          <Box
                            sx={{
                              width: 8,
                              height: 8,
                              borderRadius: '50%',
                              bgcolor: notif.color,
                              flexShrink: 0
                            }}
                          />
                        )}
                      </Box>
                    }
                    secondary={
                      <Box>
                        <Typography
                          variant="body2"
                          sx={{
                            color: 'text.secondary',
                            mb: 0.5,
                            fontSize: '0.875rem',
                            lineHeight: 1.4
                          }}
                        >
                          {notif.message}
                        </Typography>
                        <Typography
                          variant="caption"
                          sx={{
                            color: 'text.disabled',
                            fontSize: '0.75rem'
                          }}
                        >
                          {formatTime(notif.timestamp)}
                        </Typography>
                      </Box>
                    }
                  />
                  <IconButton
                    size="small"
                    onClick={(e) => {
                      e.stopPropagation();
                      deleteNotification(notif.id);
                    }}
                    sx={{ 
                      opacity: 0.5, 
                      '&:hover': { 
                        opacity: 1,
                        bgcolor: 'rgba(244, 67, 54, 0.08)',
                        color: '#f44336'
                      }
                    }}
                    aria-label="Delete notification"
                  >
                    <ClearIcon fontSize="small" />
                  </IconButton>
                </ListItem>
                {index < notifications.length - 1 && <Divider variant="inset" component="li" />}
              </React.Fragment>
            ))
          )}
        </List>

        {/* Footer */}
        {notifications.length > 0 && (
          <Box sx={{ 
            p: 2, 
            borderTop: '1px solid #e0e0e0', 
            textAlign: 'center',
            bgcolor: '#f9f9f9'
          }}>
            <Button
              variant="text"
              size="small"
              onClick={() => {
                handleClose();
                console.log('Navigate to notifications page');
              }}
              sx={{
                color: '#1976d2',
                '&:hover': {
                  bgcolor: 'rgba(25, 118, 210, 0.08)'
                }
              }}
            >
              View All Notifications
            </Button>
          </Box>
        )}
      </Menu>
    </>
  );
};

export default NotificationBell;
