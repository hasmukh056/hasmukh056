import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import html2pdf from 'html2pdf.js';
import {
  Container, Button, Box, Stepper, Step, StepLabel, Tooltip, TextField,
  Grid, Paper, Typography, IconButton, Dialog, DialogActions,
  DialogContent, DialogContentText, DialogTitle, Card, CardContent, CardActionArea,
  CircularProgress, Avatar, Chip
} from '@mui/material';
import {
  Person, School, Work, Code, EmojiEvents, Star, Add, Delete,
  Link as LinkIcon, LinkedIn, Language, Gavel, NoteAdd, Visibility, GetApp,
  CheckCircle, PhotoCamera
} from '@mui/icons-material';
import { motion, AnimatePresence } from 'framer-motion';
import './Dashboard.css';
import './ResumeBuilder.css';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';

// ✅ NAVBAR IMPORT - आपके file structure के अनुसार path adjust करें
import Navbar from "../../Navbar"; // या जहाँ भी आपका Navbar.jsx file है

// ✅ STEPS WITH PROPER ICONS
const steps = [
  { label: 'Personal', icon: <Person />, tooltip: 'Add personal info' },
  { label: 'Education', icon: <School />, tooltip: 'Add education background' },
  { label: 'Experience', icon: <Work />, tooltip: 'Add work experience' },
  { label: 'Projects', icon: <Code />, tooltip: 'Add project work' },
  { label: 'Achievements', icon: <EmojiEvents />, tooltip: 'Add achievements' },
  { label: 'Skills', icon: <Star />, tooltip: 'Add skills' },
  { label: 'Template', icon: <NoteAdd />, tooltip: 'Choose template' },
];

// ✅ ANIMATION VARIANTS
const pageVariants = {
  initial: { opacity: 0, x: 50, scale: 0.98 },
  in: { opacity: 1, x: 0, scale: 1 },
  out: { opacity: 0, x: -50, scale: 0.98 }
};

const pageTransition = {
  type: "tween",
  ease: "anticipate",
  duration: 0.4
};

const cardVariants = {
  hidden: { opacity: 0, y: 20, scale: 0.95 },
  visible: {
    opacity: 1, y: 0, scale: 1,
    transition: { duration: 0.3, ease: "easeOut" }
  },
  hover: { scale: 1.02, y: -5, transition: { duration: 0.2 } },
  tap: { scale: 0.98 }
};

// ✅ GLASS EFFECTS
const glassStyles = {
  background: 'rgba(255, 255, 255, 0.25)',
  backdropFilter: 'blur(10px)',
  WebkitBackdropFilter: 'blur(10px)',
  border: '1px solid rgba(255, 255, 255, 0.18)',
  boxShadow: '0 8px 32px 0 rgba(31, 38, 135, 0.37)',
  borderRadius: '12px',
};

function Dashboard() {
  const navigate = useNavigate();

  // ✅ STATE MANAGEMENT
  const [formData, setFormData] = useState({
    personal: {
      firstName: '', lastName: '', email: '', phone: '',
      city: '', country: '', pinCode: '', website: '', linkedIn: '', github: '', address: '',
      additionalLinks: [], photo: ''
    },
    education: {
      school: '', location: '', degree: '', field: '', month: '', year: ''
    },
    experience: {
      company: '', position: '', location: '', startDate: '', endDate: '', description: ''
    },
    projects: [
      { title: '', description: '', techStack: '', link: '' }
    ],
    achievements: ['', ''],
    skills: [''],
  });

  const [activeStep, setActiveStep] = useState(0);
  const [selectedTemplate, setSelectedTemplate] = useState('modern-professional');
  const [showLinkInputs, setShowLinkInputs] = useState(false);
  const [newLinkLabel, setNewLinkLabel] = useState('');
  const [newLinkUrl, setNewLinkUrl] = useState('');
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleteIndex, setDeleteIndex] = useState(null);
  const [isGeneratingPDF, setIsGeneratingPDF] = useState(false);

  const resumeRef = useRef();

  const templates = [
    {
      id: 'modern-professional',
      name: 'Modern Professional',
      description: 'Clean and professional design with sidebar layout',
      color: '#667eea'
    },
    {
      id: 'creative-modern',
      name: 'Creative Modern',
      description: 'Vibrant and creative design perfect for creative fields',
      color: '#FF6B6B'
    }
  ];

  // ✅ REMOVED DUPLICATE LOGOUT - Navbar handles logout

  // ✅ HANDLER FUNCTIONS
  const handleChange = (e, field, section = 'personal') => {
    setFormData(prev => ({
      ...prev,
      [section]: { ...prev[section], [field]: e.target.value },
    }));
  };

  const handleProjectChange = (index, field, value) => {
    const updated = [...formData.projects];
    updated[index][field] = value;
    setFormData(prev => ({ ...prev, projects: updated }));
  };

  const handleAddProject = () => {
    const updated = [...formData.projects, { title: '', description: '', techStack: '', link: '' }];
    setFormData(prev => ({ ...prev, projects: updated }));
  };

  const handleRemoveProject = (index) => {
    const updated = [...formData.projects];
    updated.splice(index, 1);
    setFormData(prev => ({ ...prev, projects: updated }));
  };

  const handleAddLink = () => {
    if (newLinkLabel && newLinkUrl) {
      const updatedLinks = [...(formData.personal.additionalLinks || []), { label: newLinkLabel, url: newLinkUrl }];
      setFormData(prev => ({
        ...prev,
        personal: { ...prev.personal, additionalLinks: updatedLinks },
      }));
      setNewLinkLabel('');
      setNewLinkUrl('');
      setShowLinkInputs(false);
    }
  };

  const handleDeleteLink = () => {
    if (deleteIndex !== null) {
      const updatedLinks = [...(formData.personal.additionalLinks || [])];
      updatedLinks.splice(deleteIndex, 1);
      setFormData(prev => ({
        ...prev,
        personal: { ...prev.personal, additionalLinks: updatedLinks },
      }));
      setConfirmOpen(false);
      setDeleteIndex(null);
    }
  };

  const handleTemplateSelect = (templateId) => {
    setSelectedTemplate(templateId);
  };

  const handleNext = () => setActiveStep(prev => prev + 1);
  const handleBack = () => setActiveStep(prev => prev - 1);

  const handleDownload = async (format) => {
    if (!selectedTemplate) {
      alert('⚠️ Please select a template first!');
      return;
    }

    if (!formData.personal.firstName || !formData.personal.lastName) {
      alert('⚠️ Please fill in at least your first and last name!');
      return;
    }

    setIsGeneratingPDF(true);
    try {
      const element = resumeRef.current;
      const fullName = `${formData.personal.firstName} ${formData.personal.lastName}`.trim();
      const fileName = `${fullName.replace(/\s+/g, '_')}_Resume.pdf`;

      const options = {
        margin: [0.5, 0.5, 0.5, 0.5],
        filename: fileName,
        image: { type: 'jpeg', quality: 0.98 },
        html2canvas: { 
          scale: 2, useCORS: true, letterRendering: true, logging: false,
          scrollY: 0, windowWidth: 794, windowHeight: 1123, backgroundColor: '#ffffff'
        },
        jsPDF: { unit: 'in', format: 'letter', orientation: 'portrait', compress: true }
      };

      await html2pdf().set(options).from(element).save();
      alert(`✅ PDF downloaded successfully as "${fileName}"!`);
    } catch (error) {
      console.error('❌ PDF generation failed:', error);
      alert('❌ Failed to generate PDF. Please try again.');
    } finally {
      setIsGeneratingPDF(false);
    }
  };

  const getIconByLabel = (label) => {
    const lower = label.toLowerCase();
    if (lower.includes('linkedin')) return <LinkedIn />;
    if (lower.includes('website') || lower.includes('portfolio')) return <Language />;
    if (lower.includes('license')) return <Gavel />;
    if (lower.includes('github')) return <Code />;
    return <LinkIcon />;
  };

  return (
    <Box>
      {/* ✅ NAVBAR COMPONENT */}
      <Navbar />
      
      {/* ✅ MAIN DASHBOARD CONTENT */}
      <Box
        sx={{
          minHeight: '100vh',
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          py: 4,
          paddingTop: '100px', // Space for navbar
        }}
      >
        <Container maxWidth="xl">
          {/* ✅ REMOVED DUPLICATE LOGOUT BUTTON - Navbar handles logout */}

          <Box display="flex" gap={4} minHeight="80vh">
            
            {/* ✅ LEFT SIDE - STEPPER */}
            <Box sx={{ minWidth: '300px' }}>
              <Paper elevation={0} sx={{ p: 3, position: 'sticky', top: 120, ...glassStyles }}>
                <Typography variant="h5" gutterBottom align="center" sx={{ color: '#fff', fontWeight: 'bold', mb: 3 }}>
                  ✨ Resume Builder
                </Typography>
                
                <Stepper activeStep={activeStep} orientation="vertical">
                  {steps.map((step, index) => (
                    <Step key={step.label}>
                      <Tooltip title={step.tooltip} placement="right" arrow>
                        <StepLabel
                          StepIconComponent={({ active, completed }) => (
                            <Avatar
                              sx={{
                                width: 40, height: 40,
                                bgcolor: completed ? '#4caf50' : active ? '#2196f3' : 'rgba(255,255,255,0.2)',
                                color: '#fff',
                                border: active ? '2px solid #fff' : '1px solid rgba(255,255,255,0.3)',
                              }}
                            >
                              {completed ? <CheckCircle /> : step.icon}
                            </Avatar>
                          )}
                        >
                          <Typography
                            variant="body1"
                            sx={{
                              ml: 2,
                              color: index === activeStep ? '#fff' : 'rgba(255,255,255,0.8)',
                              fontWeight: index === activeStep ? 'bold' : 'normal',
                            }}
                          >
                            {step.label}
                          </Typography>
                        </StepLabel>
                      </Tooltip>
                    </Step>
                  ))}
                </Stepper>
              </Paper>
            </Box>

            {/* ✅ CENTER - FORM SECTION */}
            <Box flex={1}>
              <Paper elevation={0} sx={{ p: 4, mb: 3, ...glassStyles, minHeight: '600px' }}>
                
                {/* Navigation Buttons */}
                <Box display="flex" justifyContent="space-between" alignItems="center" mb={4}>
                  <Button
                    onClick={handleBack}
                    disabled={activeStep === 0}
                    variant="outlined"
                    sx={{ 
                      color: '#fff', 
                      borderColor: 'rgba(255,255,255,0.5)',
                      '&:hover': { borderColor: '#fff', backgroundColor: 'rgba(255,255,255,0.1)' }
                    }}
                  >
                    ← Back
                  </Button>

                  <Typography variant="h6" sx={{ color: '#fff', fontWeight: 'bold', textAlign: 'center' }}>
                    Step {activeStep + 1}: {steps[activeStep].label}
                  </Typography>

                  {activeStep === steps.length - 1 ? (
                    <Box display="flex" gap={2}>
                      <Button
                        variant="contained"
                        startIcon={isGeneratingPDF ? <CircularProgress size={16} /> : <GetApp />}
                        onClick={() => handleDownload('pdf')}
                        disabled={!selectedTemplate || isGeneratingPDF}
                        sx={{ background: 'linear-gradient(45deg, #2196F3 30%, #21CBF3 90%)' }}
                      >
                        {isGeneratingPDF ? 'Generating...' : 'Download PDF'}
                      </Button>
                    </Box>
                  ) : (
                    <Button
                      onClick={handleNext}
                      variant="contained"
                      sx={{ background: 'linear-gradient(45deg, #FF6B6B 30%, #FF8E53 90%)' }}
                    >
                      Next →
                    </Button>
                  )}
                </Box>

                {/* ✅ FORM CONTENT WITH ALL SECTIONS */}
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeStep}
                    variants={pageVariants}
                    initial="initial"
                    animate="in"
                    exit="out"
                    transition={pageTransition}
                  >

                    {/* ✅ PERSONAL INFO FORM */}
                    {activeStep === 0 && (
                      <Box>
                        <Typography variant="h6" sx={{ color: 'white', mb: 3, fontWeight: 'bold' }}>
                          Personal Information
                        </Typography>
                        
                        <Grid container spacing={2}>
                          {[
                            { label: 'First Name', field: 'firstName', sm: 6 },
                            { label: 'Last Name', field: 'lastName', sm: 6 },
                            { label: 'Email', field: 'email', sm: 6 },
                            { label: 'Phone', field: 'phone', sm: 6 },
                            { label: 'City', field: 'city', sm: 4 },
                            { label: 'Country', field: 'country', sm: 4 },
                            { label: 'Pin Code', field: 'pinCode', sm: 4 },
                            { label: 'Website', field: 'website', sm: 6 },
                            { label: 'LinkedIn', field: 'linkedIn', sm: 6 },
                            { label: 'GitHub', field: 'github', sm: 6 },
                            { label: 'Address', field: 'address', sm: 6 }
                          ].map((input, index) => (
                            <Grid item xs={12} sm={input.sm} key={index}>
                              <TextField
                                fullWidth
                                label={input.label}
                                value={formData.personal[input.field]}
                                onChange={(e) => handleChange(e, input.field)}
                                sx={{
                                  '& .MuiOutlinedInput-root': {
                                    backgroundColor: 'rgba(255,255,255,0.1)',
                                    '& fieldset': { borderColor: 'rgba(255,255,255,0.3)' },
                                    '&:hover fieldset': { borderColor: 'rgba(255,255,255,0.5)' },
                                    '&.Mui-focused fieldset': { borderColor: '#fff' },
                                  },
                                  '& .MuiInputLabel-root': { color: 'rgba(255,255,255,0.7)' },
                                  '& .MuiInputBase-input': { color: '#fff' },
                                }}
                              />
                            </Grid>
                          ))}

                          {/* Photo Upload */}
                          <Grid item xs={12}>
                            <Typography variant="subtitle1" sx={{ color: 'white', mb: 1 }}>
                              Upload Profile Photo
                            </Typography>
                            <input
                              accept="image/*"
                              type="file"
                              onChange={(e) => {
                                const file = e.target.files[0];
                                if (file) {
                                  const reader = new FileReader();
                                  reader.onloadend = () => {
                                    setFormData((prev) => ({
                                      ...prev,
                                      personal: { ...prev.personal, photo: reader.result },
                                    }));
                                  };
                                  reader.readAsDataURL(file);
                                }
                              }}
                              style={{ display: 'none' }}
                              id="photo-upload"
                            />
                            <label htmlFor="photo-upload">
                              <Button
                                variant="outlined"
                                component="span"
                                startIcon={<PhotoCamera />}
                                sx={{ color: '#fff', borderColor: 'rgba(255,255,255,0.5)' }}
                              >
                                Upload Photo
                              </Button>
                            </label>

                            {formData.personal.photo && (
                              <Box sx={{ mt: 2 }}>
                                <Typography sx={{ color: 'white', mb: 1 }}>Preview:</Typography>
                                <Avatar
                                  src={formData.personal.photo}
                                  sx={{ width: 80, height: 80 }}
                                />
                              </Box>
                            )}
                          </Grid>

                          {/* Additional Links */}
                          <Grid item xs={12}>
                            <Typography variant="subtitle1" sx={{ color: 'white', mb: 2 }}>
                              Additional Links
                            </Typography>

                            {!showLinkInputs ? (
                              <Button
                                variant="outlined"
                                startIcon={<Add />}
                                onClick={() => setShowLinkInputs(true)}
                                sx={{ color: '#fff', borderColor: 'rgba(255,255,255,0.5)' }}
                              >
                                Add Link
                              </Button>
                            ) : (
                              <Grid container spacing={2}>
                                <Grid item xs={12} sm={4}>
                                  <TextField
                                    fullWidth
                                    label="Label"
                                    value={newLinkLabel}
                                    onChange={(e) => setNewLinkLabel(e.target.value)}
                                    sx={{
                                      '& .MuiOutlinedInput-root': {
                                        backgroundColor: 'rgba(255,255,255,0.1)',
                                        '& fieldset': { borderColor: 'rgba(255,255,255,0.3)' },
                                      },
                                      '& .MuiInputLabel-root': { color: 'rgba(255,255,255,0.7)' },
                                      '& .MuiInputBase-input': { color: '#fff' },
                                    }}
                                  />
                                </Grid>
                                <Grid item xs={12} sm={6}>
                                  <TextField
                                    fullWidth
                                    label="URL"
                                    value={newLinkUrl}
                                    onChange={(e) => setNewLinkUrl(e.target.value)}
                                    sx={{
                                      '& .MuiOutlinedInput-root': {
                                        backgroundColor: 'rgba(255,255,255,0.1)',
                                        '& fieldset': { borderColor: 'rgba(255,255,255,0.3)' },
                                      },
                                      '& .MuiInputLabel-root': { color: 'rgba(255,255,255,0.7)' },
                                      '& .MuiInputBase-input': { color: '#fff' },
                                    }}
                                  />
                                </Grid>
                                <Grid item xs={12} sm={2}>
                                  <Button
                                    variant="contained"
                                    onClick={handleAddLink}
                                    sx={{ height: '56px' }}
                                  >
                                    Add
                                  </Button>
                                </Grid>
                              </Grid>
                            )}

                            {formData.personal.additionalLinks && formData.personal.additionalLinks.length > 0 && (
                              <Box sx={{ mt: 2 }}>
                                {formData.personal.additionalLinks.map((link, index) => (
                                  <Box
                                    key={index}
                                    sx={{
                                      display: 'flex',
                                      alignItems: 'center',
                                      gap: 1,
                                      mb: 1,
                                      p: 1,
                                      backgroundColor: 'rgba(255,255,255,0.1)',
                                      borderRadius: 1
                                    }}
                                  >
                                    {getIconByLabel(link.label)}
                                    <Typography sx={{ color: 'white', flex: 1 }}>
                                      {link.label}: {link.url}
                                    </Typography>
                                    <IconButton
                                      onClick={() => {
                                        setDeleteIndex(index);
                                        setConfirmOpen(true);
                                      }}
                                      sx={{ color: '#ff5757' }}
                                    >
                                      <Delete />
                                    </IconButton>
                                  </Box>
                                ))}
                              </Box>
                            )}
                          </Grid>
                        </Grid>
                      </Box>
                    )}

                    {/* ✅ EDUCATION FORM */}
                    {activeStep === 1 && (
                      <Box>
                        <Typography variant="h6" sx={{ color: 'white', mb: 3, fontWeight: 'bold' }}>
                          Education
                        </Typography>
                        
                        <Grid container spacing={2}>
                          {[
                            { label: 'School/University', field: 'school', sm: 6 },
                            { label: 'Location', field: 'location', sm: 6 },
                            { label: 'Degree', field: 'degree', sm: 6 },
                            { label: 'Field of Study', field: 'field', sm: 6 },
                            { label: 'Month', field: 'month', sm: 6 },
                            { label: 'Year', field: 'year', sm: 6 }
                          ].map((input, index) => (
                            <Grid item xs={12} sm={input.sm} key={index}>
                              <TextField
                                fullWidth
                                label={input.label}
                                value={formData.education[input.field]}
                                onChange={(e) => handleChange(e, input.field, 'education')}
                                sx={{
                                  '& .MuiOutlinedInput-root': {
                                    backgroundColor: 'rgba(255,255,255,0.1)',
                                    '& fieldset': { borderColor: 'rgba(255,255,255,0.3)' },
                                    '&:hover fieldset': { borderColor: 'rgba(255,255,255,0.5)' },
                                    '&.Mui-focused fieldset': { borderColor: '#fff' },
                                  },
                                  '& .MuiInputLabel-root': { color: 'rgba(255,255,255,0.7)' },
                                  '& .MuiInputBase-input': { color: '#fff' },
                                }}
                              />
                            </Grid>
                          ))}
                        </Grid>
                      </Box>
                    )}

                    {/* ✅ EXPERIENCE FORM */}
                    {activeStep === 2 && (
                      <Box>
                        <Typography variant="h6" sx={{ color: 'white', mb: 3, fontWeight: 'bold' }}>
                          Experience
                        </Typography>
                        
                        <Grid container spacing={2}>
                          {[
                            { label: 'Company', field: 'company', sm: 6 },
                            { label: 'Position', field: 'position', sm: 6 },
                            { label: 'Location', field: 'location', sm: 6 },
                            { label: 'Start Date', field: 'startDate', sm: 6 },
                            { label: 'End Date', field: 'endDate', sm: 6 }
                          ].map((input, index) => (
                            <Grid item xs={12} sm={input.sm} key={index}>
                              <TextField
                                fullWidth
                                label={input.label}
                                value={formData.experience[input.field]}
                                onChange={(e) => handleChange(e, input.field, 'experience')}
                                sx={{
                                  '& .MuiOutlinedInput-root': {
                                    backgroundColor: 'rgba(255,255,255,0.1)',
                                    '& fieldset': { borderColor: 'rgba(255,255,255,0.3)' },
                                    '&:hover fieldset': { borderColor: 'rgba(255,255,255,0.5)' },
                                    '&.Mui-focused fieldset': { borderColor: '#fff' },
                                  },
                                  '& .MuiInputLabel-root': { color: 'rgba(255,255,255,0.7)' },
                                  '& .MuiInputBase-input': { color: '#fff' },
                                }}
                              />
                            </Grid>
                          ))}
                          <Grid item xs={12}>
                            <TextField
                              fullWidth
                              multiline
                              rows={4}
                              label="Job Description"
                              value={formData.experience.description}
                              onChange={(e) => handleChange(e, 'description', 'experience')}
                              sx={{
                                '& .MuiOutlinedInput-root': {
                                  backgroundColor: 'rgba(255,255,255,0.1)',
                                  '& fieldset': { borderColor: 'rgba(255,255,255,0.3)' },
                                  '&:hover fieldset': { borderColor: 'rgba(255,255,255,0.5)' },
                                  '&.Mui-focused fieldset': { borderColor: '#fff' },
                                },
                                '& .MuiInputLabel-root': { color: 'rgba(255,255,255,0.7)' },
                                '& .MuiInputBase-input': { color: '#fff' },
                              }}
                            />
                          </Grid>
                        </Grid>
                      </Box>
                    )}

                    {/* ✅ PROJECTS FORM */}
                    {activeStep === 3 && (
                      <Box>
                        <Typography variant="h6" sx={{ color: 'white', mb: 3, fontWeight: 'bold' }}>
                          Projects
                        </Typography>
                        
                        {formData.projects.map((project, index) => (
                          <Paper key={index} sx={{ p: 3, mb: 3, backgroundColor: 'rgba(255,255,255,0.1)' }}>
                            <Typography variant="h6" sx={{ color: 'white', mb: 2 }}>
                              Project {index + 1}
                            </Typography>
                            <Grid container spacing={2}>
                              <Grid item xs={12} sm={6}>
                                <TextField
                                  fullWidth
                                  label="Project Title"
                                  value={project.title}
                                  onChange={(e) => handleProjectChange(index, 'title', e.target.value)}
                                  sx={{
                                    '& .MuiOutlinedInput-root': {
                                      backgroundColor: 'rgba(255,255,255,0.1)',
                                      '& fieldset': { borderColor: 'rgba(255,255,255,0.3)' },
                                    },
                                    '& .MuiInputLabel-root': { color: 'rgba(255,255,255,0.7)' },
                                    '& .MuiInputBase-input': { color: '#fff' },
                                  }}
                                />
                              </Grid>
                              <Grid item xs={12} sm={6}>
                                <TextField
                                  fullWidth
                                  label="Tech Stack"
                                  value={project.techStack}
                                  onChange={(e) => handleProjectChange(index, 'techStack', e.target.value)}
                                  sx={{
                                    '& .MuiOutlinedInput-root': {
                                      backgroundColor: 'rgba(255,255,255,0.1)',
                                      '& fieldset': { borderColor: 'rgba(255,255,255,0.3)' },
                                    },
                                    '& .MuiInputLabel-root': { color: 'rgba(255,255,255,0.7)' },
                                    '& .MuiInputBase-input': { color: '#fff' },
                                  }}
                                />
                              </Grid>
                              <Grid item xs={12}>
                                <TextField
                                  fullWidth
                                  multiline
                                  rows={3}
                                  label="Project Description"
                                  value={project.description}
                                  onChange={(e) => handleProjectChange(index, 'description', e.target.value)}
                                  sx={{
                                    '& .MuiOutlinedInput-root': {
                                      backgroundColor: 'rgba(255,255,255,0.1)',
                                      '& fieldset': { borderColor: 'rgba(255,255,255,0.3)' },
                                    },
                                    '& .MuiInputLabel-root': { color: 'rgba(255,255,255,0.7)' },
                                    '& .MuiInputBase-input': { color: '#fff' },
                                  }}
                                />
                              </Grid>
                              <Grid item xs={12} sm={10}>
                                <TextField
                                  fullWidth
                                  label="Project Link (Optional)"
                                  value={project.link}
                                  onChange={(e) => handleProjectChange(index, 'link', e.target.value)}
                                  sx={{
                                    '& .MuiOutlinedInput-root': {
                                      backgroundColor: 'rgba(255,255,255,0.1)',
                                      '& fieldset': { borderColor: 'rgba(255,255,255,0.3)' },
                                    },
                                    '& .MuiInputLabel-root': { color: 'rgba(255,255,255,0.7)' },
                                    '& .MuiInputBase-input': { color: '#fff' },
                                  }}
                                />
                              </Grid>
                              <Grid item xs={12} sm={2}>
                                <Button
                                  variant="outlined"
                                  color="error"
                                  onClick={() => handleRemoveProject(index)}
                                  disabled={formData.projects.length === 1}
                                  sx={{ color: '#ff5757', height: '56px' }}
                                  fullWidth
                                >
                                  <Delete />
                                </Button>
                              </Grid>
                            </Grid>
                          </Paper>
                        ))}

                        <Button
                          variant="outlined"
                          startIcon={<Add />}
                          onClick={handleAddProject}
                          sx={{ color: '#fff', borderColor: 'rgba(255,255,255,0.5)' }}
                        >
                          Add Project
                        </Button>
                      </Box>
                    )}

                    {/* ✅ ACHIEVEMENTS FORM */}
                    {activeStep === 4 && (
                      <Box>
                        <Typography variant="h6" sx={{ color: 'white', mb: 3, fontWeight: 'bold' }}>
                          Achievements
                        </Typography>
                        
                        {formData.achievements.map((achievement, index) => (
                          <Grid container spacing={2} key={index} sx={{ mb: 2 }}>
                            <Grid item xs={12} sm={10}>
                              <TextField
                                fullWidth
                                label={`Achievement ${index + 1}`}
                                value={achievement}
                                onChange={(e) => {
                                  const updated = [...formData.achievements];
                                  updated[index] = e.target.value;
                                  setFormData((prev) => ({ ...prev, achievements: updated }));
                                }}
                                sx={{
                                  '& .MuiOutlinedInput-root': {
                                    backgroundColor: 'rgba(255,255,255,0.1)',
                                    '& fieldset': { borderColor: 'rgba(255,255,255,0.3)' },
                                  },
                                  '& .MuiInputLabel-root': { color: 'rgba(255,255,255,0.7)' },
                                  '& .MuiInputBase-input': { color: '#fff' },
                                }}
                              />
                            </Grid>
                            <Grid item xs={12} sm={2}>
                              <Button
                                variant="outlined"
                                color="error"
                                onClick={() => {
                                  const updated = [...formData.achievements];
                                  updated.splice(index, 1);
                                  setFormData((prev) => ({ ...prev, achievements: updated }));
                                }}
                                sx={{ color: '#ff5757', height: '56px' }}
                                fullWidth
                              >
                                <Delete />
                              </Button>
                            </Grid>
                          </Grid>
                        ))}

                        <Button
                          onClick={() => setFormData((prev) => ({
                            ...prev,
                            achievements: [...(prev.achievements || []), '']
                          }))}
                          variant="outlined"
                          startIcon={<Add />}
                          sx={{ color: '#fff', borderColor: 'rgba(255,255,255,0.5)' }}
                        >
                          Add Achievement
                        </Button>
                      </Box>
                    )}

                    {/* ✅ SKILLS FORM */}
                    {activeStep === 5 && (
                      <Box>
                        <Typography variant="h6" sx={{ color: 'white', mb: 3, fontWeight: 'bold' }}>
                          Skills
                        </Typography>
                        
                        {formData.skills.map((skill, index) => (
                          <Grid container spacing={2} key={index} sx={{ mb: 2 }}>
                            <Grid item xs={12} sm={10}>
                              <TextField
                                fullWidth
                                label={`Skill ${index + 1}`}
                                value={skill}
                                onChange={(e) => {
                                  const updatedSkills = [...formData.skills];
                                  updatedSkills[index] = e.target.value;
                                  setFormData((prev) => ({ ...prev, skills: updatedSkills }));
                                }}
                                sx={{
                                  '& .MuiOutlinedInput-root': {
                                    backgroundColor: 'rgba(255,255,255,0.1)',
                                    '& fieldset': { borderColor: 'rgba(255,255,255,0.3)' },
                                  },
                                  '& .MuiInputLabel-root': { color: 'rgba(255,255,255,0.7)' },
                                  '& .MuiInputBase-input': { color: '#fff' },
                                }}
                              />
                            </Grid>
                            <Grid item xs={12} sm={2}>
                              <Button
                                variant="outlined"
                                color="error"
                                onClick={() => {
                                  const updatedSkills = [...formData.skills];
                                  updatedSkills.splice(index, 1);
                                  setFormData((prev) => ({ ...prev, skills: updatedSkills }));
                                }}
                                sx={{ color: '#ff5757', height: '56px' }}
                                fullWidth
                              >
                                <Delete />
                              </Button>
                            </Grid>
                          </Grid>
                        ))}

                        <Button
                          onClick={() => setFormData((prev) => ({
                            ...prev,
                            skills: [...prev.skills, ''],
                          }))}
                          variant="outlined"
                          startIcon={<Add />}
                          sx={{ color: '#fff', borderColor: 'rgba(255,255,255,0.5)' }}
                        >
                          Add Skill
                        </Button>
                      </Box>
                    )}

                    {/* ✅ TEMPLATE SELECTION */}
                    {activeStep === 6 && (
                      <Box>
                        <Typography variant="h6" sx={{ color: 'white', mb: 3, fontWeight: 'bold' }}>
                          Choose Your Resume Template
                        </Typography>
                        
                        {selectedTemplate && (
                          <Typography variant="body1" sx={{ color: '#4caf50', mb: 3, fontWeight: 'bold' }}>
                            ✅ Selected: {templates.find(t => t.id === selectedTemplate)?.name}
                          </Typography>
                        )}

                        <Grid container spacing={3}>
                          {templates.map((template) => (
                            <Grid item xs={12} sm={6} key={template.id}>
                              <motion.div
                                variants={cardVariants}
                                initial="hidden"
                                animate="visible"
                                whileHover="hover"
                                whileTap="tap"
                              >
                                <Card
                                  sx={{
                                    ...glassStyles,
                                    cursor: 'pointer',
                                    border: selectedTemplate === template.id ? '3px solid #4caf50' : '1px solid rgba(255,255,255,0.18)',
                                    transform: selectedTemplate === template.id ? 'scale(1.05)' : 'scale(1)',
                                    transition: 'all 0.3s ease'
                                  }}
                                >
                                  <CardActionArea onClick={() => handleTemplateSelect(template.id)}>
                                    <CardContent sx={{ textAlign: 'center', p: 3 }}>
                                      <Box
                                        sx={{
                                          width: '100%',
                                          height: 120,
                                          backgroundColor: template.color,
                                          borderRadius: 2,
                                          mb: 2,
                                          display: 'flex',
                                          alignItems: 'center',
                                          justifyContent: 'center',
                                          color: 'white',
                                          fontSize: '24px',
                                          fontWeight: 'bold'
                                        }}
                                      >
                                        Template Preview
                                      </Box>
                                      
                                      {selectedTemplate === template.id && (
                                        <Box sx={{ mb: 2 }}>
                                          <CheckCircle sx={{ color: '#4caf50', fontSize: 40 }} />
                                        </Box>
                                      )}
                                      
                                      <Typography variant="h6" sx={{ color: 'white', fontWeight: 'bold', mb: 1 }}>
                                        {template.name}
                                      </Typography>
                                      <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.8)' }}>
                                        {template.description}
                                      </Typography>
                                    </CardContent>
                                  </CardActionArea>
                                </Card>
                              </motion.div>
                            </Grid>
                          ))}
                        </Grid>
                      </Box>
                    )}

                  </motion.div>
                </AnimatePresence>

              </Paper>
            </Box>

            {/* ✅ RIGHT SIDE - LIVE PREVIEW */}
            <Box sx={{ minWidth: '400px' }}>
              <Paper elevation={0} sx={{ p: 3, position: 'sticky', top: 120, ...glassStyles, minHeight: '600px' }}>
                <Typography variant="h6" gutterBottom align="center" sx={{ color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1, mb: 3 }}>
                  <Visibility /> Live Preview
                </Typography>
                
                {/* Live Preview Content */}
                <Box ref={resumeRef} sx={{ backgroundColor: 'white', p: 2, borderRadius: 1, minHeight: 400 }}>
                  {/* Header */}
                  <Box sx={{ textAlign: 'center', mb: 3 }}>
                    {formData.personal.photo && (
                      <Avatar
                        src={formData.personal.photo}
                        sx={{ width: 80, height: 80, mx: 'auto', mb: 2 }}
                      />
                    )}
                    <Typography variant="h4" sx={{ color: '#333', fontWeight: 'bold', mb: 1 }}>
                      {formData.personal.firstName} {formData.personal.lastName}
                    </Typography>
                    
                    {(formData.personal.email || formData.personal.phone) && (
                      <Typography variant="body2" sx={{ color: '#666', mb: 1 }}>
                        {[formData.personal.email, formData.personal.phone].filter(Boolean).join(' | ')}
                      </Typography>
                    )}
                    
                    {(formData.personal.city || formData.personal.country) && (
                      <Typography variant="body2" sx={{ color: '#666', mb: 2 }}>
                        {[formData.personal.city, formData.personal.country].filter(Boolean).join(', ')}
                      </Typography>
                    )}
                  </Box>

                  {/* Education Section */}
                  {(formData.education.school || formData.education.degree) && (
                    <Box sx={{ mb: 3 }}>
                      <Typography variant="h6" sx={{ color: '#333', fontWeight: 'bold', mb: 1, borderBottom: '2px solid #667eea', pb: 1 }}>
                        🎓 Education
                      </Typography>
                      {formData.education.degree && <Typography variant="body1" sx={{ fontWeight: 'bold' }}>{formData.education.degree}</Typography>}
                      {formData.education.field && <Typography variant="body2">{formData.education.field}</Typography>}
                      {formData.education.school && <Typography variant="body2">{formData.education.school}</Typography>}
                      {formData.education.location && <Typography variant="body2">{formData.education.location}</Typography>}
                      {(formData.education.month || formData.education.year) && (
                        <Typography variant="body2" sx={{ color: '#666' }}>
                          {[formData.education.month, formData.education.year].filter(Boolean).join(' ')}
                        </Typography>
                      )}
                    </Box>
                  )}

                  {/* Experience Section */}
                  {(formData.experience.company || formData.experience.position) && (
                    <Box sx={{ mb: 3 }}>
                      <Typography variant="h6" sx={{ color: '#333', fontWeight: 'bold', mb: 1, borderBottom: '2px solid #667eea', pb: 1 }}>
                        💼 Experience
                      </Typography>
                      {formData.experience.position && <Typography variant="body1" sx={{ fontWeight: 'bold' }}>{formData.experience.position}</Typography>}
                      {formData.experience.company && <Typography variant="body2">{formData.experience.company}</Typography>}
                      {formData.experience.location && <Typography variant="body2">{formData.experience.location}</Typography>}
                      {(formData.experience.startDate || formData.experience.endDate) && (
                        <Typography variant="body2" sx={{ color: '#666' }}>
                          {[formData.experience.startDate, formData.experience.endDate].filter(Boolean).join(' - ')}
                        </Typography>
                      )}
                      {formData.experience.description && <Typography variant="body2" sx={{ mt: 1 }}>{formData.experience.description}</Typography>}
                    </Box>
                  )}

                  {/* Projects Section */}
                  {formData.projects.some(p => p.title || p.description) && (
                    <Box sx={{ mb: 3 }}>
                      <Typography variant="h6" sx={{ color: '#333', fontWeight: 'bold', mb: 1, borderBottom: '2px solid #667eea', pb: 1 }}>
                        🚀 Projects
                      </Typography>
                      {formData.projects.map((project, index) => (
                        (project.title || project.description) && (
                          <Box key={index} sx={{ mb: 2 }}>
                            {project.title && <Typography variant="body1" sx={{ fontWeight: 'bold' }}>{project.title}</Typography>}
                            {project.techStack && <Typography variant="body2" sx={{ fontStyle: 'italic', color: '#666' }}>Tech: {project.techStack}</Typography>}
                            {project.description && <Typography variant="body2">{project.description}</Typography>}
                            {project.link && (
                              <Typography variant="body2" sx={{ color: '#1976d2' }}>
                                🔗 {project.link}
                              </Typography>
                            )}
                          </Box>
                        )
                      ))}
                    </Box>
                  )}

                  {/* Skills Section */}
                  {formData.skills.some(skill => skill.trim()) && (
                    <Box sx={{ mb: 3 }}>
                      <Typography variant="h6" sx={{ color: '#333', fontWeight: 'bold', mb: 1, borderBottom: '2px solid #667eea', pb: 1 }}>
                        ⭐ Skills
                      </Typography>
                      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                        {formData.skills.filter(skill => skill.trim()).map((skill, index) => (
                          <Chip key={index} label={skill} size="small" sx={{ backgroundColor: '#667eea', color: 'white' }} />
                        ))}
                      </Box>
                    </Box>
                  )}

                  {/* Achievements Section */}
                  {formData.achievements.some(achievement => achievement.trim()) && (
                    <Box sx={{ mb: 3 }}>
                      <Typography variant="h6" sx={{ color: '#333', fontWeight: 'bold', mb: 1, borderBottom: '2px solid #667eea', pb: 1 }}>
                        🏆 Achievements
                      </Typography>
                      {formData.achievements.filter(achievement => achievement.trim()).map((achievement, index) => (
                        <Typography key={index} variant="body2" sx={{ mb: 0.5 }}>
                          • {achievement}
                        </Typography>
                      ))}
                    </Box>
                  )}

                  {/* Links Section */}
                  {formData.personal.additionalLinks && formData.personal.additionalLinks.length > 0 && (
                    <Box sx={{ mb: 3 }}>
                      <Typography variant="h6" sx={{ color: '#333', fontWeight: 'bold', mb: 1, borderBottom: '2px solid #667eea', pb: 1 }}>
                        🔗 Links
                      </Typography>
                      {formData.personal.additionalLinks.map((link, index) => (
                        <Typography key={index} variant="body2" sx={{ mb: 0.5, color: '#1976d2' }}>
                          {link.label}: {link.url}
                        </Typography>
                      ))}
                    </Box>
                  )}
                  
                  {isGeneratingPDF && (
                    <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', p: 4 }}>
                      <CircularProgress />
                      <Typography sx={{ ml: 2 }}>Generating PDF...</Typography>
                    </Box>
                  )}
                </Box>
              </Paper>
            </Box>

          </Box>

          {/* DELETE CONFIRMATION DIALOG */}
          <Dialog open={confirmOpen} onClose={() => setConfirmOpen(false)}>
            <DialogTitle>Confirm Delete</DialogTitle>
            <DialogContent>
              <DialogContentText>Are you sure you want to delete this item?</DialogContentText>
            </DialogContent>
            <DialogActions>
              <Button onClick={() => setConfirmOpen(false)}>Cancel</Button>
              <Button onClick={handleDeleteLink} color="error">Delete</Button>
            </DialogActions>
          </Dialog>

        </Container>
      </Box>
    </Box>
  );
}

export default Dashboard;
