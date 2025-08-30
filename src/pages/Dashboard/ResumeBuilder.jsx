import React from 'react';
import { Box } from '@mui/material';
import './ResumeBuilder.css';
import ResumePreview from './ResumePreview';

function ResumeBuilder() {
  return (
    <div className="resume-builder-container">
      <Box className="form-preview-wrapper">
        <div className="form-section">
          <h2>Redirect to Dashboard to edit resume</h2>
        </div>

        <div className="preview-section">
          <ResumePreview data={JSON.parse(localStorage.getItem("formData"))} template="modern" theme={{ font: 'Arial' }} />
        </div>
      </Box>
    </div>
  );
}

export default ResumeBuilder;
