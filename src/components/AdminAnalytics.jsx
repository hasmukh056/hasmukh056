import React, { useState } from 'react';
import {
  Box, Typography, Grid, Card, CardContent, FormControl, InputLabel, 
  Select, MenuItem, Button, Paper, Chip, Avatar
} from '@mui/material';
import {
  TrendingUp, People, Download, Visibility, PersonAdd
} from '@mui/icons-material';

function AdminAnalytics({ users = [], liveUsers = [], liveUsersCount = 0 }) {
  const [dateRange, setDateRange] = useState('7days');

  // Calculate key metrics
  const calculateMetrics = () => {
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    const todayUsers = users.filter(user => 
      new Date(user.createdAt).toDateString() === today.toDateString()
    ).length;

    const yesterdayUsers = users.filter(user => 
      new Date(user.createdAt).toDateString() === yesterday.toDateString()
    ).length;

    const growthRate = yesterdayUsers > 0 ? 
      ((todayUsers - yesterdayUsers) / yesterdayUsers * 100).toFixed(1) : 0;

    return {
      totalUsers: users.length,
      liveUsers: liveUsersCount,
      todayRegistrations: todayUsers,
      growthRate: parseFloat(growthRate)
    };
  };

  const metrics = calculateMetrics();

  // Export analytics data
  const exportAnalytics = () => {
    const data = {
      metrics,
      exportDate: new Date().toISOString(),
      dateRange,
      users: users
    };
    
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `analytics-report-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <Box sx={{ p: 3 }}>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" sx={{ fontWeight: 'bold', color: '#333' }}>
          📊 Analytics Dashboard
        </Typography>
        <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
          <FormControl size="small" sx={{ minWidth: 120 }}>
            <InputLabel>Date Range</InputLabel>
            <Select
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value)}
              label="Date Range"
            >
              <MenuItem value="7days">Last 7 Days</MenuItem>
              <MenuItem value="14days">Last 14 Days</MenuItem>
              <MenuItem value="30days">Last 30 Days</MenuItem>
              <MenuItem value="90days">Last 90 Days</MenuItem>
            </Select>
          </FormControl>
          <Button
            variant="contained"
            startIcon={<Download />}
            onClick={exportAnalytics}
            sx={{ bgcolor: '#667eea' }}
          >
            Export Report
          </Button>
        </Box>
      </Box>

      {/* Key Metrics Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid xs={12} sm={6} md={3}>
          <Card sx={{ 
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', 
            color: 'white',
            height: '140px'
          }}>
            <CardContent sx={{ textAlign: 'center', py: 3 }}>
              <Avatar sx={{ bgcolor: 'rgba(255,255,255,0.2)', margin: '0 auto', mb: 1 }}>
                <People />
              </Avatar>
              <Typography variant="h4" sx={{ fontWeight: 'bold', mb: 1 }}>
                {metrics.totalUsers}
              </Typography>
              <Typography variant="body2" sx={{ opacity: 0.8 }}>
                Total Users
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid xs={12} sm={6} md={3}>
          <Card sx={{ 
            background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)', 
            color: 'white',
            height: '140px'
          }}>
            <CardContent sx={{ textAlign: 'center', py: 3 }}>
              <Avatar sx={{ bgcolor: 'rgba(255,255,255,0.2)', margin: '0 auto', mb: 1 }}>
                <Visibility />
              </Avatar>
              <Typography variant="h4" sx={{ fontWeight: 'bold', mb: 1 }}>
                {metrics.liveUsers}
              </Typography>
              <Typography variant="body2" sx={{ opacity: 0.8 }}>
                Online Now
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid xs={12} sm={6} md={3}>
          <Card sx={{ 
            background: 'linear-gradient(135deg, #fa709a 0%, #fee140 100%)', 
            color: 'white',
            height: '140px'
          }}>
            <CardContent sx={{ textAlign: 'center', py: 3 }}>
              <Avatar sx={{ bgcolor: 'rgba(255,255,255,0.2)', margin: '0 auto', mb: 1 }}>
                <PersonAdd />
              </Avatar>
              <Typography variant="h4" sx={{ fontWeight: 'bold', mb: 1 }}>
                {metrics.todayRegistrations}
              </Typography>
              <Typography variant="body2" sx={{ opacity: 0.8 }}>
                Today's Sign-ups
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid xs={12} sm={6} md={3}>
          <Card sx={{ 
            background: 'linear-gradient(135deg, #a8edea 0%, #fed6e3 100%)', 
            color: '#333',
            height: '140px'
          }}>
            <CardContent sx={{ textAlign: 'center', py: 3 }}>
              <Avatar sx={{ bgcolor: 'rgba(102, 126, 234, 0.2)', color: '#667eea', margin: '0 auto', mb: 1 }}>
                <TrendingUp />
              </Avatar>
              <Typography variant="h4" sx={{ fontWeight: 'bold', mb: 1 }}>
                {metrics.growthRate}%
              </Typography>
              <Typography variant="body2">
                Growth Rate
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* User Statistics */}
      <Grid container spacing={3}>
        {/* Recent Users */}
        <Grid xs={12} md={6}>
          <Paper sx={{ p: 3, height: 400 }}>
            <Typography variant="h6" sx={{ mb: 2, fontWeight: 'bold' }}>
              📋 Recent Users
            </Typography>
            <Box sx={{ maxHeight: 300, overflow: 'auto' }}>
              {users.slice(0, 10).map((user, index) => (
                <Box
                  key={index}
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    mb: 2,
                    p: 2,
                    borderRadius: 2,
                    bgcolor: index % 2 === 0 ? 'rgba(102, 126, 234, 0.1)' : 'rgba(76, 175, 80, 0.1)',
                    transition: 'all 0.2s ease',
                    '&:hover': {
                      transform: 'translateX(5px)',
                      boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
                    }
                  }}
                >
                  <Avatar sx={{ mr: 2, bgcolor: index % 2 === 0 ? '#667eea' : '#4caf50' }}>
                    {user.name ? user.name.charAt(0).toUpperCase() : 'U'}
                  </Avatar>
                  <Box sx={{ flex: 1 }}>
                    <Typography variant="subtitle1" sx={{ fontWeight: 'bold' }}>
                      {user.name} {user.surname}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {user.email}
                    </Typography>
                  </Box>
                  <Box sx={{ textAlign: 'right' }}>
                    <Typography variant="caption" color="primary">
                      {new Date(user.createdAt).toLocaleDateString()}
                    </Typography>
                  </Box>
                </Box>
              ))}
              {users.length === 0 && (
                <Typography color="text.secondary" sx={{ textAlign: 'center', mt: 4 }}>
                  No users registered yet
                </Typography>
              )}
            </Box>
          </Paper>
        </Grid>

        {/* Live Users */}
        <Grid xs={12} md={6}>
          <Paper sx={{ p: 3, height: 400 }}>
            <Typography variant="h6" sx={{ mb: 2, fontWeight: 'bold' }}>
              🟢 Currently Online Users ({liveUsersCount})
            </Typography>
            {liveUsers.length > 0 ? (
              <Box sx={{ maxHeight: 300, overflow: 'auto' }}>
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                  {liveUsers.map((user, index) => (
                    <Chip
                      key={index}
                      avatar={
                        <Avatar sx={{ bgcolor: '#4caf50', width: 24, height: 24 }}>
                          {user.name ? user.name.charAt(0).toUpperCase() : 'U'}
                        </Avatar>
                      }
                      label={`${user.name || user.email} (${user.role || 'user'})`}
                      color="success"
                      variant="outlined"
                      size="small"
                    />
                  ))}
                </Box>
              </Box>
            ) : (
              <Box sx={{ 
                display: 'flex', 
                flexDirection: 'column', 
                alignItems: 'center', 
                justifyContent: 'center', 
                height: 200,
                bgcolor: 'rgba(0,0,0,0.02)',
                borderRadius: 2,
                border: '2px dashed #e0e0e0'
              }}>
                <Avatar sx={{ bgcolor: 'grey.300', mb: 2 }}>
                  <People />
                </Avatar>
                <Typography color="text.secondary" variant="h6">
                  No users currently online
                </Typography>
                <Typography color="text.secondary" variant="body2" sx={{ mt: 1 }}>
                  Users will appear here when they log in
                </Typography>
              </Box>
            )}
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
}

export default AdminAnalytics;
