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

// ✅ IMPORTS
import Navbar from "../../Navbar";
import ResumePreview from './ResumePreview'; // 🔥 IMPORTANT - YE ADD KARIYE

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

  // 🔥 FIXED TEMPLATES ARRAY - BLUE PROFESSIONAL ADDED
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
    },
    {
      id: 'blue-professional',
      name: 'Blue Professional',
      description: 'Professional blue sidebar design with clean layout',
      color: '#2C5282'
    }
  ];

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
    <Container maxWidth="xl" sx={{ py: 2 }}>
      {/* ✅ NAVBAR COMPONENT */}
      <Navbar />

      {/* ✅ MAIN DASHBOARD CONTENT */}
      <Box sx={{
        display: 'flex',
        gap: 3,
        minHeight: '90vh',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        borderRadius: '20px',
        padding: '20px',
        mt: 2,
      }}>

        {/* ✅ LEFT SIDE - STEPPER */}
        <Paper sx={{
          width: '250px',
          padding: '20px',
          ...glassStyles,
          display: 'flex',
          flexDirection: 'column',
        }}>
          <Typography variant="h5" sx={{ color: '#fff', mb: 3, textAlign: 'center', fontWeight: 'bold' }}>
            ✨ Resume Builder
          </Typography>

          <Stepper activeStep={activeStep} orientation="vertical" sx={{ flexGrow: 1 }}>
            {steps.map((step, index) => {
              const completed = index < activeStep;
              return (
                <Step key={step.label}>
                  <Tooltip title={step.tooltip} placement="right">
                    <StepLabel
                      sx={{
                        '& .MuiStepLabel-label': { color: '#fff !important', fontWeight: '500' },
                        '& .MuiStepIcon-root': { color: completed ? '#4CAF50' : 'rgba(255,255,255,0.5)' },
                        '& .MuiStepIcon-text': { fill: '#fff' },
                      }}
                      StepIconComponent={() => (
                        <Box sx={{
                          width: 24, height: 24, borderRadius: '50%',
                          bgcolor: completed ? '#4CAF50' : 'rgba(255,255,255,0.3)',
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          border: index === activeStep ? '2px solid #FFD700' : 'none'
                        }}>
                          {completed ? <CheckCircleIcon sx={{ fontSize: 16, color: '#fff' }} /> : step.icon}
                        </Box>
                      )}
                    >
                      {step.label}
                    </StepLabel>
                  </Tooltip>
                </Step>
              );
            })}
          </Stepper>
        </Paper>

        {/* ✅ CENTER - FORM SECTION */}
        <Paper sx={{ flex: 1, padding: '30px', ...glassStyles, overflow: 'auto' }}>
          <AnimatePresence mode="wait">
            <motion.div
              key={activeStep}
              variants={pageVariants}
              initial="initial"
              animate="in"
              exit="out"
              transition={pageTransition}
            >
              {/* Navigation Buttons */}
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}>
                <Button
                  onClick={handleBack}
                  disabled={activeStep === 0}
                  variant="outlined"
                  startIcon={<span>←</span>}
                  sx={{ color: '#fff', borderColor: 'rgba(255,255,255,0.5)' }}
                >
                  Back
                </Button>

                <Typography variant="h5" sx={{ color: '#fff', fontWeight: 'bold' }}>
                  Step {activeStep + 1}: {steps[activeStep].label}
                </Typography>

                {activeStep === steps.length - 1 ? (
                  <Button
                    variant="contained"
                    startIcon={isGeneratingPDF ? <CircularProgress size={20} color="inherit" /> : <GetApp />}
                    onClick={() => handleDownload('pdf')}
                    disabled={!selectedTemplate || isGeneratingPDF}
                    sx={{ background: 'linear-gradient(45deg, #2196F3 30%, #21CBF3 90%)' }}
                  >
                    {isGeneratingPDF ? 'Generating...' : 'Download PDF'}
                  </Button>
                ) : (
                  <Button
                    onClick={handleNext}
                    variant="contained"
                    endIcon={<span>→</span>}
                    sx={{ background: 'linear-gradient(45deg, #FF6B6B 30%, #FF8E53 90%)' }}
                  >
                    Next
                  </Button>
                )}
              </Box>

              {/* ✅ ALL YOUR EXISTING FORM SECTIONS (Personal, Education, etc.) */}
              {activeStep === 0 && (
                <Box>
                  <Typography variant="h6" sx={{ color: '#fff', mb: 3 }}>
                    Personal Information
                  </Typography>
                  <Grid container spacing={3}>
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
                      <Typography variant="subtitle1" sx={{ color: '#fff', mb: 2 }}>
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
                          <Typography sx={{ color: '#fff', mb: 1 }}>Preview:</Typography>
                          <Avatar src={formData.personal.photo} sx={{ width: 80, height: 80 }} />
                        </Box>
                      )}
                    </Grid>

                    {/* Additional Links Section */}
                    <Grid item xs={12}>
                      <Typography variant="subtitle1" sx={{ color: '#fff', mb: 2 }}>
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
                        <Grid container spacing={2} alignItems="center">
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
                            <Button onClick={handleAddLink} variant="contained" size="large">
                              Add
                            </Button>
                          </Grid>
                        </Grid>
                      )}

                      {formData.personal.additionalLinks && formData.personal.additionalLinks.length > 0 && (
                        <Box sx={{ mt: 2 }}>
                          {formData.personal.additionalLinks.map((link, index) => (
                            <Chip
                              key={index}
                              icon={getIconByLabel(link.label)}
                              label={`${link.label}: ${link.url}`}
                              onDelete={() => {
                                setDeleteIndex(index);
                                setConfirmOpen(true);
                              }}
                              deleteIcon={<Delete sx={{ color: '#ff5757' }} />}
                              sx={{ m: 0.5, backgroundColor: 'rgba(255,255,255,0.2)', color: '#fff' }}
                            />
                          ))}
                        </Box>
                      )}
                    </Grid>
                  </Grid>
                </Box>
              )}

              {/* Education Form - Step 1 */}
              {activeStep === 1 && (
                <Box>
                  <Typography variant="h6" sx={{ color: '#fff', mb: 3 }}>Education</Typography>
                  <Grid container spacing={3}>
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

              {/* Experience Form - Step 2 */}
              {activeStep === 2 && (
                <Box>
                  <Typography variant="h6" sx={{ color: '#fff', mb: 3 }}>Experience</Typography>
                  <Grid container spacing={3}>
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

              {/* Projects Form - Step 3 */}
              {activeStep === 3 && (
                <Box>
                  <Typography variant="h6" sx={{ color: '#fff', mb: 3 }}>Projects</Typography>
                  {formData.projects.map((project, index) => (
                    <Card key={index} sx={{ mb: 3, backgroundColor: 'rgba(255,255,255,0.1)', backdropFilter: 'blur(10px)' }}>
                      <CardContent>
                        <Typography variant="h6" sx={{ color: '#fff', mb: 2 }}>Project {index + 1}</Typography>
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
                          <Grid item xs={10}>
                            <TextField
                              fullWidth
                              label="Project Link"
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
                          <Grid item xs={2}>
                            <Button
                              variant="outlined"
                              color="error"
                              startIcon={<Delete />}
                              onClick={() => handleRemoveProject(index)}
                              disabled={formData.projects.length === 1}
                              sx={{ color: '#ff5757', height: '56px' }}
                              fullWidth
                            >
                              Remove
                            </Button>
                          </Grid>
                        </Grid>
                      </CardContent>
                    </Card>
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

              {/* Achievements Form - Step 4 */}
              {activeStep === 4 && (
                <Box>
                  <Typography variant="h6" sx={{ color: '#fff', mb: 3 }}>Achievements</Typography>
                  {formData.achievements.map((achievement, index) => (
                    <Grid container spacing={2} key={index} sx={{ mb: 2 }}>
                      <Grid item xs={10}>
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
                      <Grid item xs={2}>
                        <Button
                          variant="outlined"
                          color="error"
                          startIcon={<Delete />}
                          onClick={() => {
                            const updated = [...formData.achievements];
                            updated.splice(index, 1);
                            setFormData((prev) => ({ ...prev, achievements: updated }));
                          }}
                          sx={{ color: '#ff5757', height: '56px' }}
                          fullWidth
                        >
                          Remove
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

              {/* Skills Form - Step 5 */}
              {activeStep === 5 && (
                <Box>
                  <Typography variant="h6" sx={{ color: '#fff', mb: 3 }}>Skills</Typography>
                  {formData.skills.map((skill, index) => (
                    <Grid container spacing={2} key={index} sx={{ mb: 2 }}>
                      <Grid item xs={10}>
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
                      <Grid item xs={2}>
                        <Button
                          variant="outlined"
                          color="error"
                          startIcon={<Delete />}
                          onClick={() => {
                            const updatedSkills = [...formData.skills];
                            updatedSkills.splice(index, 1);
                            setFormData((prev) => ({ ...prev, skills: updatedSkills }));
                          }}
                          sx={{ color: '#ff5757', height: '56px' }}
                          fullWidth
                        >
                          Remove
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

              {/* Template Selection - Step 6 */}
              {activeStep === 6 && (
                <Box>
                  <Typography variant="h4" sx={{ color: '#fff', mb: 4, textAlign: 'center' }}>
                    Choose Your Resume Template
                  </Typography>

                  {selectedTemplate && (
                    <Typography variant="h6" sx={{ color: '#4CAF50', mb: 3, textAlign: 'center' }}>
                      ✅ Selected: {templates.find(t => t.id === selectedTemplate)?.name}
                    </Typography>
                  )}

                  <Grid container spacing={3}>
                    {templates.map((template) => (
                      <Grid item xs={12} md={4} key={template.id}>
                        <motion.div
                          variants={cardVariants}
                          initial="hidden"
                          animate="visible"
                          whileHover="hover"
                          whileTap="tap"
                        >
                          <Card
                            sx={{
                              cursor: 'pointer',
                              height: '250px',
                              ...glassStyles,
                              border: selectedTemplate === template.id ? '3px solid #FFD700' : '1px solid rgba(255,255,255,0.18)',
                              position: 'relative',
                              overflow: 'hidden'
                            }}
                          >
                            <CardActionArea sx={{ height: '100%' }} onClick={() => handleTemplateSelect(template.id)}>
                              <Box
                                sx={{
                                  height: '140px',
                                  background: `linear-gradient(135deg, ${template.color} 0%, ${template.color}88 100%)`,
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  position: 'relative'
                                }}
                              >
                                <Typography variant="h6" sx={{ color: '#fff', fontWeight: 'bold' }}>
                                  Template Preview
                                </Typography>
                                {selectedTemplate === template.id && (
                                  <CheckCircle sx={{ position: 'absolute', top: 10, right: 10, color: '#FFD700', fontSize: 30 }} />
                                )}
                              </Box>
                              <CardContent>
                                <Typography variant="h6" sx={{ color: '#fff', fontWeight: 'bold', mb: 1 }}>
                                  {template.name}
                                </Typography>
                                <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.7)' }}>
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

        {/* 🔥 FIXED RIGHT SIDE - LIVE PREVIEW WITH RESUMEPREVIEW COMPONENT */}
        <Paper sx={{
          width: '400px',
          ...glassStyles,
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden'
        }}>
          <Box sx={{
            padding: '15px',
            background: 'linear-gradient(135deg, rgba(255,255,255,0.3) 0%, rgba(255,255,255,0.1) 100%)',
            borderBottom: '1px solid rgba(255,255,255,0.2)'
          }}>
            <Typography variant="h6" sx={{ color: '#fff', textAlign: 'center', fontWeight: 'bold' }}>
              Live Preview
            </Typography>
          </Box>

          {/* 🔥 MAIN LIVE PREVIEW - Now uses ResumePreview component */}
          <Box 
            ref={resumeRef} 
            sx={{ 
              flex: 1, 
              overflow: 'auto', 
              backgroundColor: '#ffffff',
              '& > *': {
                transform: 'scale(0.6)',
                transformOrigin: 'top left',
                width: '166.67%'
              }
            }}
          >
            <ResumePreview data={formData} template={selectedTemplate} />
          </Box>

          {isGeneratingPDF && (
            <Box sx={{
              position: 'absolute',
              top: 0, left: 0, right: 0, bottom: 0,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              backgroundColor: 'rgba(0,0,0,0.7)', color: '#fff'
            }}>
              <Box sx={{ textAlign: 'center' }}>
                <CircularProgress color="inherit" sx={{ mb: 2 }} />
                <Typography>Generating PDF...</Typography>
              </Box>
            </Box>
          )}
        </Paper>
      </Box>

      {/* DELETE CONFIRMATION DIALOG */}
      <Dialog open={confirmOpen} onClose={() => setConfirmOpen(false)}>
        <DialogTitle>Confirm Delete</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Are you sure you want to delete this item?
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setConfirmOpen(false)}>Cancel</Button>
          <Button onClick={handleDeleteLink} color="error">Delete</Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
}

export default Dashboard;
