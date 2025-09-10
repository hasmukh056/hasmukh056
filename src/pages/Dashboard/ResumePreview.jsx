import React from 'react';
import { Box, Typography, Divider, Avatar } from '@mui/material';
import './ResumeBuilder.css';

function ResumePreview({ data, template = 'modern-professional' }) {
  if (!data) return null;

  const {
    personal = {},
    education = {},
    experience = {},
    projects = [],
    achievements = [],
    skills = [],
  } = data;

  const fullName = `${personal.firstName || ''} ${personal.lastName || ''}`.trim();

  // 🔥 NEW BLUE PROFESSIONAL TEMPLATE
  if (template === 'blue-professional') {
    return (
      <Box
        sx={{
          width: '100%',
          minHeight: '842px',
          backgroundColor: '#ffffff',
          display: 'flex',
          fontFamily: 'Arial, sans-serif',
          fontSize: '14px',
          lineHeight: '1.4'
        }}
      >
        {/* LEFT SIDEBAR - Blue */}
        <Box
          sx={{
            width: '250px',
            backgroundColor: '#2C5282',
            color: 'white',
            padding: '30px 20px',
            display: 'flex',
            flexDirection: 'column',
            gap: '25px'
          }}
        >
          {/* Profile Photo */}
          {personal.photo && (
            <Box sx={{ textAlign: 'center', marginBottom: '20px' }}>
              <Avatar
                src={personal.photo}
                sx={{
                  width: 120,
                  height: 120,
                  margin: '0 auto',
                  border: '4px solid rgba(255,255,255,0.2)'
                }}
              />
            </Box>
          )}

          {/* Profile Section */}
          <Box>
            <Typography
              variant="h6"
              sx={{
                color: '#FFD700',
                fontWeight: 'bold',
                fontSize: '16px',
                marginBottom: '15px',
                textTransform: 'uppercase',
                letterSpacing: '1px'
              }}
            >
              PROFILE
            </Typography>
            <Typography sx={{ fontSize: '12px', lineHeight: '1.6' }}>
              {experience.description || 'Professional with expertise in various domains and strong commitment to excellence.'}
            </Typography>
          </Box>

          {/* Contact Info */}
          <Box>
            <Typography
              variant="h6"
              sx={{
                color: '#FFD700',
                fontWeight: 'bold',
                fontSize: '16px',
                marginBottom: '15px',
                textTransform: 'uppercase',
                letterSpacing: '1px'
              }}
            >
              CONTACT
            </Typography>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {personal.phone && (
                <Typography sx={{ fontSize: '12px' }}>
                  📱 {personal.phone}
                </Typography>
              )}
              {personal.email && (
                <Typography sx={{ fontSize: '12px' }}>
                  ✉️ {personal.email}
                </Typography>
              )}
              {personal.address && (
                <Typography sx={{ fontSize: '12px' }}>
                  🏠 {personal.address}
                </Typography>
              )}
              {(personal.city || personal.country) && (
                <Typography sx={{ fontSize: '12px' }}>
                  📍 {[personal.city, personal.country].filter(Boolean).join(', ')}
                </Typography>
              )}
              {personal.linkedIn && (
                <Typography sx={{ fontSize: '12px' }}>
                  💼 {personal.linkedIn}
                </Typography>
              )}
              {personal.website && (
                <Typography sx={{ fontSize: '12px' }}>
                  🌐 {personal.website}
                </Typography>
              )}
              {personal.github && (
                <Typography sx={{ fontSize: '12px' }}>
                  🔗 {personal.github}
                </Typography>
              )}
            </Box>
          </Box>

          {/* Skills */}
          {skills.filter(skill => skill.trim()).length > 0 && (
            <Box>
              <Typography
                variant="h6"
                sx={{
                  color: '#FFD700',
                  fontWeight: 'bold',
                  fontSize: '16px',
                  marginBottom: '15px',
                  textTransform: 'uppercase',
                  letterSpacing: '1px'
                }}
              >
                SKILLS
              </Typography>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {skills.filter(skill => skill.trim()).map((skill, index) => (
                  <Typography key={index} sx={{ fontSize: '12px' }}>
                    • {skill}
                  </Typography>
                ))}
              </Box>
            </Box>
          )}

          {/* Languages/Additional Links */}
          {personal.additionalLinks && personal.additionalLinks.length > 0 && (
            <Box>
              <Typography
                variant="h6"
                sx={{
                  color: '#FFD700',
                  fontWeight: 'bold',
                  fontSize: '16px',
                  marginBottom: '15px',
                  textTransform: 'uppercase',
                  letterSpacing: '1px'
                }}
              >
                LANGUAGES
              </Typography>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {personal.additionalLinks.map((link, index) => (
                  <Typography key={index} sx={{ fontSize: '12px' }}>
                    • {link.label}
                  </Typography>
                ))}
              </Box>
            </Box>
          )}
        </Box>

        {/* RIGHT MAIN CONTENT */}
        <Box
          sx={{
            flex: 1,
            padding: '40px 30px',
            backgroundColor: '#ffffff',
            color: '#333333'
          }}
        >
          {/* Header */}
          <Box sx={{ marginBottom: '30px' }}>
            <Typography
              variant="h4"
              sx={{
                fontWeight: 'bold',
                fontSize: '32px',
                color: '#2C5282',
                textTransform: 'uppercase',
                letterSpacing: '2px',
                marginBottom: '5px'
              }}
            >
              {personal.firstName || 'YOUR NAME'}
            </Typography>
            <Typography
              variant="h4"
              sx={{
                fontWeight: 'bold',
                fontSize: '32px',
                color: '#2C5282',
                textTransform: 'uppercase',
                letterSpacing: '2px',
                marginBottom: '10px'
              }}
            >
              {personal.lastName || ''}
            </Typography>
            <Typography
              sx={{
                fontSize: '18px',
                color: '#666666',
                textTransform: 'uppercase',
                letterSpacing: '1px'
              }}
            >
              {experience.position || 'PROFESSIONAL TITLE'}
            </Typography>
          </Box>

          {/* Work Experience */}
          {experience.position && (
            <Box sx={{ marginBottom: '25px' }}>
              <Typography
                variant="h6"
                sx={{
                  color: '#2C5282',
                  fontWeight: 'bold',
                  fontSize: '16px',
                  textTransform: 'uppercase',
                  letterSpacing: '1px',
                  marginBottom: '15px',
                  borderBottom: '2px solid #FFD700',
                  paddingBottom: '5px'
                }}
              >
                WORK EXPERIENCE
              </Typography>
              <Box>
                <Typography sx={{ fontWeight: 'bold', fontSize: '14px', marginBottom: '5px' }}>
                  {experience.position}
                </Typography>
                <Typography sx={{ color: '#2C5282', fontSize: '13px', marginBottom: '5px' }}>
                  {experience.company} | {experience.startDate} - {experience.endDate}
                </Typography>
                {experience.location && (
                  <Typography sx={{ fontSize: '12px', marginBottom: '8px', color: '#666' }}>
                    📍 {experience.location}
                  </Typography>
                )}
                <Typography sx={{ fontSize: '12px', lineHeight: '1.6' }}>
                  {experience.description}
                </Typography>
              </Box>
            </Box>
          )}

          {/* Education */}
          {education.degree && (
            <Box sx={{ marginBottom: '25px' }}>
              <Typography
                variant="h6"
                sx={{
                  color: '#2C5282',
                  fontWeight: 'bold',
                  fontSize: '16px',
                  textTransform: 'uppercase',
                  letterSpacing: '1px',
                  marginBottom: '15px',
                  borderBottom: '2px solid #FFD700',
                  paddingBottom: '5px'
                }}
              >
                EDUCATION
              </Typography>
              <Box>
                <Typography sx={{ fontWeight: 'bold', fontSize: '14px', marginBottom: '5px' }}>
                  {education.degree} {education.field ? `in ${education.field}` : ''}
                </Typography>
                <Typography sx={{ color: '#2C5282', fontSize: '13px', marginBottom: '5px' }}>
                  {education.school} | {education.month} {education.year}
                </Typography>
                {education.location && (
                  <Typography sx={{ fontSize: '12px', color: '#666' }}>
                    📍 {education.location}
                  </Typography>
                )}
              </Box>
            </Box>
          )}

          {/* Projects */}
          {projects.filter(project => project.title.trim()).length > 0 && (
            <Box sx={{ marginBottom: '25px' }}>
              <Typography
                variant="h6"
                sx={{
                  color: '#2C5282',
                  fontWeight: 'bold',
                  fontSize: '16px',
                  textTransform: 'uppercase',
                  letterSpacing: '1px',
                  marginBottom: '15px',
                  borderBottom: '2px solid #FFD700',
                  paddingBottom: '5px'
                }}
              >
                PROJECTS
              </Typography>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                {projects.filter(project => project.title.trim()).map((project, index) => (
                  <Box key={index}>
                    <Typography sx={{ fontWeight: 'bold', fontSize: '14px', marginBottom: '5px' }}>
                      {project.title}
                    </Typography>
                    {project.techStack && (
                      <Typography sx={{ color: '#2C5282', fontSize: '12px', marginBottom: '5px' }}>
                        Tech Stack: {project.techStack}
                      </Typography>
                    )}
                    <Typography sx={{ fontSize: '12px', lineHeight: '1.6', marginBottom: '5px' }}>
                      {project.description}
                    </Typography>
                    {project.link && (
                      <Typography sx={{ fontSize: '12px', color: '#2C5282' }}>
                        🔗 Link: {project.link}
                      </Typography>
                    )}
                  </Box>
                ))}
              </Box>
            </Box>
          )}

          {/* Achievements */}
          {achievements.filter(achievement => achievement.trim()).length > 0 && (
            <Box>
              <Typography
                variant="h6"
                sx={{
                  color: '#2C5282',
                  fontWeight: 'bold',
                  fontSize: '16px',
                  textTransform: 'uppercase',
                  letterSpacing: '1px',
                  marginBottom: '15px',
                  borderBottom: '2px solid #FFD700',
                  paddingBottom: '5px'
                }}
              >
                ACHIEVEMENTS
              </Typography>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {achievements.filter(achievement => achievement.trim()).map((achievement, index) => (
                  <Typography key={index} sx={{ fontSize: '12px', lineHeight: '1.6' }}>
                    • {achievement}
                  </Typography>
                ))}
              </Box>
            </Box>
          )}
        </Box>
      </Box>
    );
  }

  // ✅ EXISTING TEMPLATES (Modern Professional & Creative Modern)
  if (template === 'modern-professional') {
    return (
      <Box
        sx={{
          width: '100%',
          minHeight: '842px',
          backgroundColor: '#ffffff',
          display: 'flex',
          fontFamily: 'Arial, sans-serif',
          fontSize: '14px'
        }}
      >
        {/* Sidebar */}
        <Box
          sx={{
            width: '200px',
            backgroundColor: '#f8f9fa',
            padding: '20px',
            borderRight: '1px solid #e9ecef'
          }}
        >
          {/* Profile Section */}
          {personal.photo && (
            <Avatar
              src={personal.photo}
              sx={{ width: 80, height: 80, margin: '0 auto 20px auto' }}
            />
          )}

          <Typography variant="h6" sx={{ fontWeight: 'bold', mb: 1, textAlign: 'center' }}>
            {fullName}
          </Typography>
          <Typography variant="body2" sx={{ mb: 3, textAlign: 'center', color: '#666' }}>
            {experience.position || 'Professional'}
          </Typography>

          {/* Contact Info */}
          <Typography variant="h6" sx={{ fontWeight: 'bold', mb: 2, fontSize: '14px' }}>
            Contact
          </Typography>
          <Box sx={{ mb: 3 }}>
            {personal.email && (
              <Typography variant="body2" sx={{ mb: 1, fontSize: '12px' }}>
                📧 {personal.email}
              </Typography>
            )}
            {personal.phone && (
              <Typography variant="body2" sx={{ mb: 1, fontSize: '12px' }}>
                📱 {personal.phone}
              </Typography>
            )}
            {personal.city && personal.country && (
              <Typography variant="body2" sx={{ mb: 1, fontSize: '12px' }}>
                🌍 {personal.city}, {personal.country}
              </Typography>
            )}
          </Box>

          {/* Skills */}
          {skills.filter(skill => skill.trim()).length > 0 && (
            <>
              <Typography variant="h6" sx={{ fontWeight: 'bold', mb: 2, fontSize: '14px' }}>
                Skills
              </Typography>
              <Box sx={{ mb: 3 }}>
                {skills.filter(skill => skill.trim()).map((skill, index) => (
                  <Typography key={index} variant="body2" sx={{ mb: 0.5, fontSize: '12px' }}>
                    • {skill}
                  </Typography>
                ))}
              </Box>
            </>
          )}

          {/* Additional Links */}
          {personal.additionalLinks && personal.additionalLinks.length > 0 && (
            <>
              <Typography variant="h6" sx={{ fontWeight: 'bold', mb: 2, fontSize: '14px' }}>
                Links
              </Typography>
              <Box>
                {personal.additionalLinks.map((link, index) => (
                  <Typography key={index} variant="body2" sx={{ mb: 0.5, fontSize: '12px' }}>
                    🔗 {link.label}
                  </Typography>
                ))}
              </Box>
            </>
          )}
        </Box>

        {/* Main Content */}
        <Box sx={{ flex: 1, padding: '20px 30px' }}>
          {/* Header */}
          <Typography variant="h4" sx={{ fontWeight: 'bold', mb: 1 }}>
            {fullName}
          </Typography>
          <Typography variant="h6" sx={{ color: '#666', mb: 4 }}>
            {experience.position || 'Professional Title'}
          </Typography>

          {/* Experience */}
          {experience.position && (
            <>
              <Typography variant="h5" sx={{ fontWeight: 'bold', mb: 2, fontSize: '18px' }}>
                Experience
              </Typography>
              <Box sx={{ mb: 4 }}>
                <Typography variant="h6" sx={{ fontWeight: 'bold', mb: 1 }}>
                  {experience.position}
                </Typography>
                <Typography variant="body1" sx={{ mb: 1, color: '#666' }}>
                  {experience.company} | {experience.startDate} - {experience.endDate}
                </Typography>
                <Typography variant="body2" sx={{ lineHeight: 1.6 }}>
                  {experience.description}
                </Typography>
              </Box>
            </>
          )}

          {/* Projects */}
          {projects.filter(project => project.title.trim()).length > 0 && (
            <>
              <Typography variant="h5" sx={{ fontWeight: 'bold', mb: 2, fontSize: '18px' }}>
                Projects
              </Typography>
              <Box sx={{ mb: 4 }}>
                {projects.filter(project => project.title.trim()).map((project, index) => (
                  <Box key={index} sx={{ mb: 3 }}>
                    <Typography variant="h6" sx={{ fontWeight: 'bold', mb: 1 }}>
                      {project.title}
                    </Typography>
                    <Typography variant="body2" sx={{ mb: 1, color: '#666' }}>
                      Tech Stack: {project.techStack}
                    </Typography>
                    <Typography variant="body2" sx={{ mb: 1, lineHeight: 1.6 }}>
                      {project.description}
                    </Typography>
                    {project.link && (
                      <Typography variant="body2" sx={{ color: '#007bff' }}>
                        Link: {project.link}
                      </Typography>
                    )}
                  </Box>
                ))}
              </Box>
            </>
          )}

          {/* Education */}
          {education.degree && (
            <>
              <Typography variant="h5" sx={{ fontWeight: 'bold', mb: 2, fontSize: '18px' }}>
                Education
              </Typography>
              <Box sx={{ mb: 4 }}>
                <Typography variant="h6" sx={{ fontWeight: 'bold', mb: 1 }}>
                  {education.degree} in {education.field}
                </Typography>
                <Typography variant="body1" sx={{ mb: 1, color: '#666' }}>
                  {education.school}, {education.location}
                </Typography>
                <Typography variant="body2">
                  Graduated: {education.month} {education.year}
                </Typography>
              </Box>
            </>
          )}

          {/* Achievements */}
          {achievements.filter(achievement => achievement.trim()).length > 0 && (
            <>
              <Typography variant="h5" sx={{ fontWeight: 'bold', mb: 2, fontSize: '18px' }}>
                Achievements
              </Typography>
              <Box>
                {achievements.filter(achievement => achievement.trim()).map((achievement, index) => (
                  <Typography key={index} variant="body2" sx={{ mb: 1, lineHeight: 1.6 }}>
                    • {achievement}
                  </Typography>
                ))}
              </Box>
            </>
          )}
        </Box>
      </Box>
    );
  }

  // Creative Modern Template
  return (
    <Box
      sx={{
        width: '100%',
        minHeight: '842px',
        backgroundColor: '#ffffff',
        display: 'flex',
        fontFamily: 'Arial, sans-serif',
        fontSize: '14px'
      }}
    >
      {/* Sidebar */}
      <Box
        sx={{
          width: '200px',
          backgroundColor: '#FF6B6B',
          color: 'white',
          padding: '20px'
        }}
      >
        {/* Profile Section */}
        {personal.photo && (
          <Avatar
            src={personal.photo}
            sx={{ width: 80, height: 80, margin: '0 auto 20px auto' }}
          />
        )}

        <Typography variant="h6" sx={{ fontWeight: 'bold', mb: 1, textAlign: 'center' }}>
          {fullName}
        </Typography>
        <Typography variant="body2" sx={{ mb: 3, textAlign: 'center' }}>
          {experience.position || 'Creative Professional'}
        </Typography>

        {/* Contact Info */}
        <Typography variant="h6" sx={{ fontWeight: 'bold', mb: 2, fontSize: '14px' }}>
          Contact Info
        </Typography>
        <Box sx={{ mb: 3 }}>
          {personal.email && (
            <Typography variant="body2" sx={{ mb: 1, fontSize: '12px' }}>
              📧 {personal.email}
            </Typography>
          )}
          {personal.phone && (
            <Typography variant="body2" sx={{ mb: 1, fontSize: '12px' }}>
              📱 {personal.phone}
            </Typography>
          )}
          {personal.city && personal.country && (
            <Typography variant="body2" sx={{ mb: 1, fontSize: '12px' }}>
              🌍 {personal.city}, {personal.country}
            </Typography>
          )}
          {personal.additionalLinks && personal.additionalLinks.length > 0 && (
            personal.additionalLinks.map((link, index) => (
              <Typography key={index} variant="body2" sx={{ mb: 1, fontSize: '12px' }}>
                💼 {link.label}
              </Typography>
            ))
          )}
        </Box>

        {/* Core Skills */}
        {skills.filter(skill => skill.trim()).length > 0 && (
          <>
            <Typography variant="h6" sx={{ fontWeight: 'bold', mb: 2, fontSize: '14px' }}>
              Core Skills
            </Typography>
            <Box>
              {skills.filter(skill => skill.trim()).map((skill, index) => (
                <Box key={index} sx={{
                  backgroundColor: 'rgba(255,255,255,0.2)',
                  padding: '4px 8px',
                  borderRadius: '12px',
                  mb: 1,
                  fontSize: '11px'
                }}>
                  {skill}
                </Box>
              ))}
            </Box>
          </>
        )}
      </Box>

      {/* Main Content */}
      <Box sx={{ flex: 1, padding: '20px 30px' }}>
        {/* Header */}
        <Typography variant="h4" sx={{ fontWeight: 'bold', mb: 1, color: '#FF6B6B' }}>
          {fullName}
        </Typography>
        <Typography variant="h6" sx={{ color: '#666', mb: 4 }}>
          {experience.position || 'Creative Professional'}
        </Typography>

        {/* Professional Experience */}
        {experience.position && (
          <>
            <Typography variant="h5" sx={{ fontWeight: 'bold', mb: 2, fontSize: '18px', color: '#FF6B6B' }}>
              Professional Experience
            </Typography>
            <Box sx={{ mb: 4 }}>
              <Typography variant="h6" sx={{ fontWeight: 'bold', mb: 1 }}>
                {experience.position}
              </Typography>
              <Typography variant="body1" sx={{ mb: 1, color: '#666' }}>
                {experience.company} | {experience.startDate} - {experience.endDate}
              </Typography>
              <Typography variant="body2" sx={{ lineHeight: 1.6 }}>
                {experience.description}
              </Typography>
            </Box>
          </>
        )}

        {/* Projects */}
        {projects.filter(project => project.title.trim()).length > 0 && (
          <>
            <Typography variant="h5" sx={{ fontWeight: 'bold', mb: 2, fontSize: '18px', color: '#FF6B6B' }}>
              Featured Projects
            </Typography>
            <Box sx={{ mb: 4 }}>
              {projects.filter(project => project.title.trim()).map((project, index) => (
                <Box key={index} sx={{ mb: 3 }}>
                  <Typography variant="h6" sx={{ fontWeight: 'bold', mb: 1 }}>
                    {project.title}
                  </Typography>
                  <Typography variant="body2" sx={{ mb: 1, color: '#FF6B6B' }}>
                    {project.techStack}
                  </Typography>
                  <Typography variant="body2" sx={{ mb: 1, lineHeight: 1.6 }}>
                    {project.description}
                  </Typography>
                  {project.link && (
                    <Typography variant="body2" sx={{ color: '#007bff' }}>
                      Project Link: {project.link}
                    </Typography>
                  )}
                </Box>
              ))}
            </Box>
          </>
        )}

        {/* Education */}
        {education.degree && (
          <>
            <Typography variant="h5" sx={{ fontWeight: 'bold', mb: 2, fontSize: '18px', color: '#FF6B6B' }}>
              Education
            </Typography>
            <Box sx={{ mb: 4 }}>
              <Typography variant="h6" sx={{ fontWeight: 'bold', mb: 1 }}>
                {education.degree}
              </Typography>
              <Typography variant="body1" sx={{ mb: 1, color: '#666' }}>
                {education.school} | {education.month} {education.year}
              </Typography>
              <Typography variant="body2">
                Field of Study: {education.field}
              </Typography>
            </Box>
          </>
        )}

        {/* Achievements */}
        {achievements.filter(achievement => achievement.trim()).length > 0 && (
          <>
            <Typography variant="h5" sx={{ fontWeight: 'bold', mb: 2, fontSize: '18px', color: '#FF6B6B' }}>
              Key Achievements
            </Typography>
            <Box>
              {achievements.filter(achievement => achievement.trim()).map((achievement, index) => (
                <Box key={index} sx={{
                  backgroundColor: '#FFF5F5',
                  padding: '8px 12px',
                  borderLeft: '4px solid #FF6B6B',
                  mb: 2
                }}>
                  {achievement}
                </Box>
              ))}
            </Box>
          </>
        )}
      </Box>
    </Box>
  );
}

export default ResumePreview;
