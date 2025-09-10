import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Typography,
  Button,
  Container,
  Grid,
  Card,
  CardContent,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Avatar,
  Chip,
  useTheme,
  useMediaQuery,
  Fade,
  Grow,
  Slide,
  IconButton,
  Paper,
  LinearProgress,
  Divider
} from '@mui/material';
import {
  CheckCircle as CheckCircleIcon,
  Speed as SpeedIcon,
  Palette as PaletteIcon,
  CloudDownload as CloudDownloadIcon,
  Security as SecurityIcon,
  People as PeopleIcon,
  Star as StarIcon,
  Assignment as AssignmentIcon,
  GetApp as GetAppIcon,
  ArrowForward as ArrowForwardIcon,
  WorkOutline as WorkIcon,
  TrendingUp as TrendingUpIcon,
  AutoAwesome as AutoAwesomeIcon,
  Rocket as RocketIcon,
  EmojiEvents as TrophyIcon,
  Timeline as TimelineIcon,
  Psychology as BrainIcon,
  Verified as VerifiedIcon,
  PlayArrow as PlayIcon
} from '@mui/icons-material';

function Home() {
  const navigate = useNavigate();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const [animationStep, setAnimationStep] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setAnimationStep((prev) => (prev + 1) % 3);
    }, 2000);
    return () => clearInterval(timer);
  }, []);

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: '#0a0b1e', overflow: 'hidden' }}>
      {/* Animated Background */}
      <Box
        sx={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          background: `
            radial-gradient(circle at 20% 50%, rgba(120, 119, 198, 0.3) 0%, transparent 50%),
            radial-gradient(circle at 80% 20%, rgba(255, 119, 198, 0.3) 0%, transparent 50%),
            radial-gradient(circle at 40% 80%, rgba(120, 219, 255, 0.3) 0%, transparent 50%),
            linear-gradient(135deg, #0a0b1e 0%, #1a1b3a 50%, #2a2b5a 100%)
          `,
          zIndex: -2
        }}
      />

      {/* Floating Particles */}
      <Box
        sx={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          zIndex: -1,
          '&::before, &::after': {
            content: '""',
            position: 'absolute',
            width: '300px',
            height: '300px',
            borderRadius: '50%',
            background: 'linear-gradient(45deg, rgba(255, 119, 198, 0.1), rgba(120, 219, 255, 0.1))',
            animation: 'float 6s ease-in-out infinite alternate'
          },
          '&::before': {
            top: '10%',
            left: '10%',
            animationDelay: '0s'
          },
          '&::after': {
            bottom: '10%',
            right: '10%',
            animationDelay: '3s'
          }
        }}
      />

      {/* Hero Section */}
      <Box
        sx={{
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          position: 'relative',
          '&::before': {
            content: '""',
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'linear-gradient(135deg, rgba(120, 119, 198, 0.1) 0%, rgba(255, 119, 198, 0.1) 100%)',
            backdropFilter: 'blur(1px)'
          }
        }}
      >
        <Container maxWidth="xl" sx={{ position: 'relative', zIndex: 2 }}>
          <Grid container spacing={6} alignItems="center">
            <Grid item xs={12} lg={6}>
              <Fade in timeout={1000}>
                <Box>
                  {/* Floating Badge */}
                  <Grow in timeout={1200}>
                    <Chip
                      icon={<TrophyIcon />}
                      label="🏆 #1 Resume Builder of 2024"
                      sx={{
                        mb: 4,
                        px: 3,
                        py: 1,
                        background: 'linear-gradient(45deg, rgba(255, 215, 0, 0.2), rgba(255, 165, 0, 0.2))',
                        backdropFilter: 'blur(10px)',
                        border: '1px solid rgba(255, 215, 0, 0.3)',
                        color: '#FFD700',
                        fontWeight: 'bold',
                        fontSize: '1rem',
                        '&:hover': {
                          transform: 'scale(1.05)',
                          boxShadow: '0 0 30px rgba(255, 215, 0, 0.5)'
                        },
                        transition: 'all 0.3s ease'
                      }}
                    />
                  </Grow>

                  {/* Main Headline */}
                  <Typography
                    variant="h1"
                    sx={{
                      fontWeight: 900,
                      mb: 3,
                      fontSize: { xs: '3rem', md: '4.5rem', lg: '5.5rem' },
                      lineHeight: 1.1,
                      background: 'linear-gradient(135deg, #fff 0%, #7877c6 50%, #ff77c6 100%)',
                      backgroundClip: 'text',
                      WebkitBackgroundClip: 'text',
                      WebkitTextFillColor: 'transparent',
                      textAlign: { xs: 'center', lg: 'left' },
                      animation: 'glow 2s ease-in-out infinite alternate'
                    }}
                  >
                    Build Stunning
                    <br />
                    <Box
                      component="span"
                      sx={{
                        background: 'linear-gradient(135deg, #ff77c6 0%, #78dbff 100%)',
                        backgroundClip: 'text',
                        WebkitBackgroundClip: 'text',
                        WebkitTextFillColor: 'transparent'
                      }}
                    >
                      Dream Resumes
                    </Box>
                    ⚡
                  </Typography>

                  {/* Animated Subtitle */}
                  <Typography
                    variant="h4"
                    sx={{
                      mb: 4,
                      fontSize: { xs: '1.3rem', md: '1.8rem' },
                      fontWeight: 300,
                      color: 'rgba(255, 255, 255, 0.8)',
                      textAlign: { xs: 'center', lg: 'left' },
                      maxWidth: 600
                    }}
                  >
                    Create ATS-optimized resumes in{' '}
                    <Box
                      component="span"
                      sx={{
                        color: '#78dbff',
                        fontWeight: 'bold',
                        position: 'relative',
                        '&::after': {
                          content: '""',
                          position: 'absolute',
                          bottom: -2,
                          left: 0,
                          width: '100%',
                          height: 2,
                          background: 'linear-gradient(90deg, #78dbff, #ff77c6)',
                          animation: 'shimmer 2s infinite'
                        }
                      }}
                    >
                      under 5 minutes
                    </Box>
                    {' '}with AI-powered suggestions 🚀
                  </Typography>

                  {/* Feature Pills */}
                  <Box sx={{ mb: 4, display: 'flex', gap: 2, flexWrap: 'wrap', justifyContent: { xs: 'center', lg: 'flex-start' } }}>
                    {[
                      { icon: '🎯', text: 'ATS Optimized' },
                      { icon: '⚡', text: '5 Min Build' },
                      { icon: '🎨', text: '50+ Templates' },
                      { icon: '💯', text: '100% Free' }
                    ].map((pill, index) => (
                      <Grow in timeout={1500 + index * 200} key={index}>
                        <Chip
                          icon={<span style={{ fontSize: '1.2rem' }}>{pill.icon}</span>}
                          label={pill.text}
                          sx={{
                            px: 2,
                            py: 1,
                            background: 'rgba(255, 255, 255, 0.1)',
                            backdropFilter: 'blur(10px)',
                            border: '1px solid rgba(255, 255, 255, 0.2)',
                            color: 'white',
                            fontWeight: 'bold',
                            '&:hover': {
                              background: 'rgba(255, 255, 255, 0.2)',
                              transform: 'translateY(-2px)',
                              boxShadow: '0 10px 25px rgba(0,0,0,0.3)'
                            },
                            transition: 'all 0.3s ease'
                          }}
                        />
                      </Grow>
                    ))}
                  </Box>

                  {/* CTA Buttons */}
                  <Box 
                    sx={{ 
                      display: 'flex', 
                      gap: 3, 
                      flexWrap: 'wrap',
                      justifyContent: { xs: 'center', lg: 'flex-start' }
                    }}
                  >
                    <Button
                      variant="contained"
                      size="large"
                      onClick={() => navigate('/register')}
                      sx={{
                        px: 5,
                        py: 2,
                        borderRadius: 4,
                        fontSize: '1.3rem',
                        fontWeight: 'bold',
                        background: 'linear-gradient(135deg, #ff77c6 0%, #7877c6 100%)',
                        boxShadow: '0 10px 30px rgba(255, 119, 198, 0.4)',
                        '&:hover': {
                          background: 'linear-gradient(135deg, #ff88d6 0%, #8988d6 100%)',
                          transform: 'translateY(-3px)',
                          boxShadow: '0 20px 40px rgba(255, 119, 198, 0.6)'
                        },
                        transition: 'all 0.3s ease'
                      }}
                      endIcon={<RocketIcon />}
                    >
                      Build Now - FREE
                    </Button>
                    <Button
                      variant="outlined"
                      size="large"
                      onClick={() => navigate('/login')}
                      sx={{
                        px: 5,
                        py: 2,
                        borderRadius: 4,
                        fontSize: '1.2rem',
                        borderColor: 'rgba(255, 255, 255, 0.3)',
                        color: 'white',
                        backdropFilter: 'blur(10px)',
                        '&:hover': {
                          borderColor: 'rgba(255, 255, 255, 0.6)',
                          background: 'rgba(255, 255, 255, 0.1)',
                          transform: 'translateY(-3px)',
                          boxShadow: '0 20px 40px rgba(255, 255, 255, 0.1)'
                        },
                        transition: 'all 0.3s ease'
                      }}
                      startIcon={<PlayIcon />}
                    >
                      Watch Demo
                    </Button>
                  </Box>
                </Box>
              </Fade>
            </Grid>

            {/* Hero Animation */}
            <Grid item xs={12} lg={6}>
              <Fade in timeout={1500}>
                <Box 
                  sx={{ 
                    textAlign: 'center',
                    position: 'relative',
                    '&::before': {
                      content: '""',
                      position: 'absolute',
                      top: '50%',
                      left: '50%',
                      width: '400px',
                      height: '400px',
                      borderRadius: '50%',
                      background: 'radial-gradient(circle, rgba(120, 219, 255, 0.2) 0%, transparent 70%)',
                      transform: 'translate(-50%, -50%)',
                      animation: 'pulse 3s ease-in-out infinite'
                    }
                  }}
                >
                  <Box
                    sx={{
                      position: 'relative',
                      zIndex: 2,
                      '& img': {
                        maxWidth: '100%',
                        height: 'auto',
                        filter: 'drop-shadow(0 30px 50px rgba(0,0,0,0.3))',
                        animation: 'float 4s ease-in-out infinite'
                      }
                    }}
                  >
                    <img
                      src="https://cdn-icons-png.flaticon.com/512/3135/3135715.png"
                      alt="Resume Builder"
                      style={{ maxWidth: 450 }}
                    />
                  </Box>

                  {/* Floating Elements */}
                  {[
                    { icon: '✨', top: '10%', left: '10%', delay: '0s' },
                    { icon: '🎯', top: '20%', right: '15%', delay: '1s' },
                    { icon: '💼', bottom: '30%', left: '5%', delay: '2s' },
                    { icon: '🚀', bottom: '10%', right: '10%', delay: '3s' }
                  ].map((elem, index) => (
                    <Box
                      key={index}
                      sx={{
                        position: 'absolute',
                        ...elem,
                        fontSize: '2rem',
                        animation: `float 3s ease-in-out infinite`,
                        animationDelay: elem.delay,
                        zIndex: 3
                      }}
                    >
                      {elem.icon}
                    </Box>
                  ))}
                </Box>
              </Fade>
            </Grid>
          </Grid>
        </Container>
      </Box>

      {/* Statistics Section with Glass Effect */}
      <Box sx={{ py: 10, position: 'relative' }}>
        <Container maxWidth="lg">
          <Grid container spacing={4}>
            {[
              { icon: <PeopleIcon />, number: '50K+', label: 'Happy Users', color: '#ff77c6' },
              { icon: <StarIcon />, number: '4.9★', label: 'User Rating', color: '#ffd700' },
              { icon: <TrendingUpIcon />, number: '98%', label: 'Success Rate', color: '#78dbff' },
              { icon: <VerifiedIcon />, number: '500+', label: 'Companies', color: '#7fff7f' }
            ].map((stat, index) => (
              <Grid item xs={6} md={3} key={index}>
                <Grow in timeout={1000 + index * 200}>
                  <Card
                    elevation={0}
                    sx={{
                      textAlign: 'center',
                      p: 4,
                      background: 'rgba(255, 255, 255, 0.05)',
                      backdropFilter: 'blur(20px)',
                      border: '1px solid rgba(255, 255, 255, 0.1)',
                      borderRadius: 4,
                      color: 'white',
                      position: 'relative',
                      overflow: 'hidden',
                      '&:hover': {
                        transform: 'translateY(-10px) scale(1.02)',
                        background: 'rgba(255, 255, 255, 0.1)',
                        boxShadow: `0 20px 40px ${stat.color}40`
                      },
                      transition: 'all 0.4s ease',
                      '&::before': {
                        content: '""',
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        right: 0,
                        height: '3px',
                        background: `linear-gradient(90deg, ${stat.color}, transparent)`,
                        animation: 'shimmer 2s infinite'
                      }
                    }}
                  >
                    <Avatar
                      sx={{
                        bgcolor: stat.color,
                        width: 70,
                        height: 70,
                        mx: 'auto',
                        mb: 2,
                        boxShadow: `0 10px 20px ${stat.color}40`
                      }}
                    >
                      {stat.icon}
                    </Avatar>
                    <Typography 
                      variant="h3" 
                      sx={{ 
                        fontWeight: 'bold', 
                        mb: 1,
                        background: `linear-gradient(135deg, ${stat.color}, white)`,
                        backgroundClip: 'text',
                        WebkitBackgroundClip: 'text',
                        WebkitTextFillColor: 'transparent'
                      }}
                    >
                      {stat.number}
                    </Typography>
                    <Typography variant="h6" sx={{ color: 'rgba(255,255,255,0.8)', fontWeight: 500 }}>
                      {stat.label}
                    </Typography>
                  </Card>
                </Grow>
              </Grid>
            ))}
          </Grid>
        </Container>
      </Box>

      {/* Features Section with 3D Cards */}
      <Box sx={{ py: 12 }}>
        <Container maxWidth="lg">
          <Box sx={{ textAlign: 'center', mb: 10 }}>
            <Chip
              icon={<AutoAwesomeIcon />}
              label="✨ Powerful Features"
              sx={{
                mb: 4,
                px: 3,
                py: 1,
                background: 'rgba(120, 119, 198, 0.2)',
                backdropFilter: 'blur(10px)',
                border: '1px solid rgba(120, 119, 198, 0.3)',
                color: '#7877c6',
                fontWeight: 'bold',
                fontSize: '1.1rem'
              }}
            />
            <Typography
              variant="h2"
              sx={{
                fontWeight: 900,
                mb: 3,
                fontSize: { xs: '2.5rem', md: '4rem' },
                background: 'linear-gradient(135deg, #fff 0%, #7877c6 50%, #ff77c6 100%)',
                backgroundClip: 'text',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent'
              }}
            >
              Why Choose Our Builder? 🎯
            </Typography>
            <Typography
              variant="h5"
              sx={{
                color: 'rgba(255, 255, 255, 0.7)',
                maxWidth: 700,
                mx: 'auto',
                fontWeight: 300
              }}
            >
              Everything you need to create professional resumes that get you hired faster
            </Typography>
          </Box>

          <Grid container spacing={4}>
            {[
              {
                icon: <BrainIcon />,
                title: 'AI-Powered Content',
                description: 'Smart suggestions for job-specific content that matches your industry',
                gradient: 'linear-gradient(135deg, #ff6b6b, #ee5a52)',
                delay: 0
              },
              {
                icon: <SpeedIcon />,
                title: 'Lightning Fast',
                description: 'Build professional resumes in under 5 minutes with our streamlined process',
                gradient: 'linear-gradient(135deg, #4ecdc4, #44a08d)',
                delay: 200
              },
              {
                icon: <PaletteIcon />,
                title: '50+ Premium Templates',
                description: 'Choose from professionally designed templates optimized for ATS systems',
                gradient: 'linear-gradient(135deg, #45b7d1, #96c93d)',
                delay: 400
              },
              {
                icon: <SecurityIcon />,
                title: 'Auto-Save & Secure',
                description: 'Never lose your progress with automatic saving and enterprise-grade security',
                gradient: 'linear-gradient(135deg, #f093fb, #f5576c)',
                delay: 600
              },
              {
                icon: <TimelineIcon />,
                title: 'ATS Optimization',
                description: 'All templates are tested with major ATS systems for maximum compatibility',
                gradient: 'linear-gradient(135deg, #4facfe, #00f2fe)',
                delay: 800
              },
              {
                icon: <CloudDownloadIcon />,
                title: 'Multiple Formats',
                description: 'Download in PDF, Word, or share via direct link with employers',
                gradient: 'linear-gradient(135deg, #a8edea, #fed6e3)',
                delay: 1000
              }
            ].map((feature, index) => (
              <Grid item xs={12} md={6} lg={4} key={index}>
                <Grow in timeout={1200 + feature.delay}>
                  <Card
                    elevation={0}
                    sx={{
                      height: '100%',
                      background: 'rgba(255, 255, 255, 0.05)',
                      backdropFilter: 'blur(20px)',
                      border: '1px solid rgba(255, 255, 255, 0.1)',
                      borderRadius: 4,
                      p: 4,
                      color: 'white',
                      position: 'relative',
                      overflow: 'hidden',
                      cursor: 'pointer',
                      '&:hover': {
                        transform: 'translateY(-15px) rotateX(5deg)',
                        background: 'rgba(255, 255, 255, 0.1)',
                        boxShadow: '0 30px 60px rgba(0,0,0,0.3)'
                      },
                      transition: 'all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275)',
                      transformStyle: 'preserve-3d',
                      '&::before': {
                        content: '""',
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        right: 0,
                        height: '4px',
                        background: feature.gradient,
                        borderRadius: '4px 4px 0 0'
                      }
                    }}
                  >
                    <Avatar
                      sx={{
                        width: 80,
                        height: 80,
                        background: feature.gradient,
                        mb: 3,
                        boxShadow: '0 15px 35px rgba(0,0,0,0.3)'
                      }}
                    >
                      {feature.icon}
                    </Avatar>
                    <Typography
                      variant="h5"
                      sx={{
                        fontWeight: 'bold',
                        mb: 2,
                        background: feature.gradient,
                        backgroundClip: 'text',
                        WebkitBackgroundClip: 'text',
                        WebkitTextFillColor: 'transparent'
                      }}
                    >
                      {feature.title}
                    </Typography>
                    <Typography
                      variant="body1"
                      sx={{
                        color: 'rgba(255, 255, 255, 0.8)',
                        lineHeight: 1.6,
                        fontSize: '1.1rem'
                      }}
                    >
                      {feature.description}
                    </Typography>
                  </Card>
                </Grow>
              </Grid>
            ))}
          </Grid>
        </Container>
      </Box>

      {/* Process Section with Timeline */}
      <Box sx={{ py: 12 }}>
        <Container maxWidth="lg">
          <Box sx={{ textAlign: 'center', mb: 10 }}>
            <Typography
              variant="h2"
              sx={{
                fontWeight: 900,
                mb: 4,
                fontSize: { xs: '2.5rem', md: '4rem' },
                background: 'linear-gradient(135deg, #fff 0%, #78dbff 100%)',
                backgroundClip: 'text',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent'
              }}
            >
              How It Works 🚀
            </Typography>
          </Box>

          <Grid container spacing={6} alignItems="center">
            {[
              {
                step: '01',
                title: 'Choose Template',
                description: 'Select from our collection of ATS-optimized, professional templates',
                icon: '🎨',
                color: '#ff77c6'
              },
              {
                step: '02',
                title: 'Add Your Details',
                description: 'Fill in your information with AI-powered suggestions and auto-complete',
                icon: '✍️',
                color: '#78dbff'
              },
              {
                step: '03',
                title: 'Download & Apply',
                description: 'Get your professional resume in multiple formats and start applying',
                icon: '🎉',
                color: '#7fff7f'
              }
            ].map((step, index) => (
              <Grid item xs={12} md={4} key={index}>
                <Slide direction="up" in timeout={1000 + index * 300}>
                  <Card
                    elevation={0}
                    sx={{
                      p: 5,
                      textAlign: 'center',
                      background: `linear-gradient(135deg, ${step.color}20, rgba(255,255,255,0.05))`,
                      backdropFilter: 'blur(20px)',
                      border: `2px solid ${step.color}40`,
                      borderRadius: 4,
                      color: 'white',
                      position: 'relative',
                      '&:hover': {
                        transform: 'scale(1.05)',
                        boxShadow: `0 25px 50px ${step.color}40`
                      },
                      transition: 'all 0.4s ease'
                    }}
                  >
                    <Typography
                      variant="h2"
                      sx={{
                        fontSize: '4rem',
                        fontWeight: 900,
                        mb: 2,
                        opacity: 0.2,
                        position: 'absolute',
                        top: 20,
                        right: 20,
                        color: step.color
                      }}
                    >
                      {step.step}
                    </Typography>
                    <Typography variant="h1" sx={{ fontSize: '5rem', mb: 3 }}>
                      {step.icon}
                    </Typography>
                    <Typography
                      variant="h5"
                      sx={{
                        fontWeight: 'bold',
                        mb: 3,
                        color: step.color
                      }}
                    >
                      {step.title}
                    </Typography>
                    <Typography
                      variant="body1"
                      sx={{
                        color: 'rgba(255, 255, 255, 0.8)',
                        fontSize: '1.1rem',
                        lineHeight: 1.6
                      }}
                    >
                      {step.description}
                    </Typography>
                  </Card>
                </Slide>
              </Grid>
            ))}
          </Grid>
        </Container>
      </Box>

      {/* Final CTA Section */}
      <Box
        sx={{
          py: 15,
          background: 'linear-gradient(135deg, rgba(120, 119, 198, 0.3) 0%, rgba(255, 119, 198, 0.3) 100%)',
          backdropFilter: 'blur(20px)',
          textAlign: 'center',
          position: 'relative',
          '&::before': {
            content: '""',
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'url("data:image/svg+xml,%3Csvg width="60" height="60" viewBox="0 0 60 60" xmlns="http://www.w3.org/2000/svg"%3E%3Cg fill="none" fill-rule="evenodd"%3E%3Cg fill="%23ffffff" fill-opacity="0.05"%3E%3Ccircle cx="30" cy="30" r="2"/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")',
            opacity: 0.3
          }
        }}
      >
        <Container maxWidth="md" sx={{ position: 'relative', zIndex: 2 }}>
          <Typography
            variant="h2"
            sx={{
              fontWeight: 900,
              mb: 3,
              fontSize: { xs: '2.5rem', md: '4rem' },
              background: 'linear-gradient(135deg, #fff 0%, #ff77c6 100%)',
              backgroundClip: 'text',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent'
            }}
          >
            Ready to Land Your Dream Job? 🎯
          </Typography>
          <Typography
            variant="h5"
            sx={{
              mb: 6,
              color: 'rgba(255, 255, 255, 0.8)',
              fontWeight: 300,
              maxWidth: 600,
              mx: 'auto'
            }}
          >
            Join 50,000+ professionals who got hired faster with our AI-powered resume builder
          </Typography>
          
          <Box sx={{ display: 'flex', gap: 4, justifyContent: 'center', flexWrap: 'wrap' }}>
            <Button
              variant="contained"
              size="large"
              onClick={() => navigate('/register')}
              sx={{
                px: 6,
                py: 3,
                borderRadius: 4,
                fontSize: '1.4rem',
                fontWeight: 'bold',
                background: 'linear-gradient(135deg, #ff77c6 0%, #7877c6 100%)',
                boxShadow: '0 15px 35px rgba(255, 119, 198, 0.5)',
                '&:hover': {
                  background: 'linear-gradient(135deg, #ff88d6 0%, #8988d6 100%)',
                  transform: 'translateY(-5px) scale(1.02)',
                  boxShadow: '0 25px 50px rgba(255, 119, 198, 0.7)'
                },
                transition: 'all 0.4s ease'
              }}
              endIcon={<RocketIcon />}
            >
              Start Building - It's FREE! 🚀
            </Button>
          </Box>

          <Typography
            variant="body2"
            sx={{
              mt: 4,
              color: 'rgba(255, 255, 255, 0.6)',
              fontSize: '1rem'
            }}
          >
            ✅ No Credit Card Required • ✅ 100% Free Forever • ✅ 5 Minute Setup
          </Typography>
        </Container>
      </Box>

      {/* Footer */}
      <Box
        sx={{
          py: 6,
          background: 'rgba(0, 0, 0, 0.5)',
          backdropFilter: 'blur(10px)',
          textAlign: 'center',
          borderTop: '1px solid rgba(255, 255, 255, 0.1)'
        }}
      >
        <Container maxWidth="lg">
          <Typography variant="h6" sx={{ color: 'rgba(255, 255, 255, 0.8)', mb: 2 }}>
            ResumeBuilder Pro
          </Typography>
          <Typography variant="body2" sx={{ color: 'rgba(255, 255, 255, 0.5)' }}>
            © 2024 ResumeBuilder Pro. All rights reserved. Built with ❤️ for job seekers worldwide 🌟
          </Typography>
        </Container>
      </Box>

      {/* CSS Keyframes */}
      <style jsx>{`
        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-20px); }
        }
        @keyframes pulse {
          0%, 100% { transform: translate(-50%, -50%) scale(1); opacity: 0.7; }
          50% { transform: translate(-50%, -50%) scale(1.1); opacity: 1; }
        }
        @keyframes shimmer {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(100%); }
        }
        @keyframes glow {
          0%, 100% { text-shadow: 0 0 20px rgba(255, 119, 198, 0.5); }
          50% { text-shadow: 0 0 30px rgba(255, 119, 198, 0.8), 0 0 40px rgba(120, 219, 255, 0.3); }
        }
      `}</style>
    </Box>
  );
}

export default Home;
