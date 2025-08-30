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

  if (template === 'modern-professional') {
    return (
      <Box className="resume-preview modern-template">
        <Box sx={{ display: 'flex', minHeight: '100vh' }}>
          {/* Sidebar */}
          <Box sx={{ 
            width: '30%', 
            background: 'linear-gradient(135deg, #2c3e50, #34495e)', 
            color: 'white', 
            p: 3 
          }}>
            {/* Profile Section */}
            <Box sx={{ textAlign: 'center', mb: 4 }}>
              {personal.photo && (
                <Avatar
                  src={personal.photo}
                  sx={{ width: 120, height: 120, mx: 'auto', mb: 2 }}
                />
              )}
              <Typography variant="h5" sx={{ fontWeight: 'bold', mb: 1 }}>
                {fullName}
              </Typography>
              <Typography variant="body1" sx={{ opacity: 0.9 }}>
                {experience.position || 'Professional'}
              </Typography>
            </Box>

            {/* Contact Info */}
            <Box sx={{ mb: 3 }}>
              <Typography variant="h6" sx={{ mb: 2, borderBottom: '2px solid white', pb: 1 }}>
                Contact
              </Typography>
              {personal.email && (
                <Typography variant="body2" sx={{ mb: 1 }}>📧 {personal.email}</Typography>
              )}
              {personal.phone && (
                <Typography variant="body2" sx={{ mb: 1 }}>📱 {personal.phone}</Typography>
              )}
              {personal.city && personal.country && (
                <Typography variant="body2" sx={{ mb: 1 }}>
                  🌍 {personal.city}, {personal.country}
                </Typography>
              )}
            </Box>

            {/* Skills */}
            {skills.filter(skill => skill.trim()).length > 0 && (
              <Box sx={{ mb: 3 }}>
                <Typography variant="h6" sx={{ mb: 2, borderBottom: '2px solid white', pb: 1 }}>
                  Skills
                </Typography>
                {skills.filter(skill => skill.trim()).map((skill, index) => (
                  <Typography key={index} variant="body2" sx={{ mb: 0.5 }}>
                    • {skill}
                  </Typography>
                ))}
              </Box>
            )}

            {/* Additional Links */}
            {personal.additionalLinks && personal.additionalLinks.length > 0 && (
              <Box>
                <Typography variant="h6" sx={{ mb: 2, borderBottom: '2px solid white', pb: 1 }}>
                  Links
                </Typography>
                {personal.additionalLinks.map((link, index) => (
                  <Typography key={index} variant="body2" sx={{ mb: 0.5 }}>
                    🔗 {link.label}
                  </Typography>
                ))}
              </Box>
            )}
          </Box>

          {/* Main Content */}
          <Box sx={{ flex: 1, p: 3, backgroundColor: '#f8f9fa' }}>
            {/* Header */}
            <Box sx={{ 
              backgroundColor: '#2c3e50', 
              color: 'white', 
              p: 3, 
              textAlign: 'center', 
              mb: 3,
              mx: -3,
              mt: -3
            }}>
              <Typography variant="h3" sx={{ fontWeight: 'bold' }}>
                {fullName}
              </Typography>
              <Typography variant="h6">
                {experience.position || 'Professional Title'}
              </Typography>
            </Box>

            {/* Experience */}
            {experience.position && (
              <Box sx={{ mb: 4 }}>
                <Typography variant="h4" sx={{ 
                  color: '#2c3e50', 
                  borderBottom: '2px solid #667eea', 
                  pb: 1, 
                  mb: 2 
                }}>
                  Experience
                </Typography>
                <Box>
                  <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                    {experience.position}
                  </Typography>
                  <Typography variant="body1" sx={{ color: '#667eea', fontWeight: 'bold' }}>
                    {experience.company} | {experience.startDate} - {experience.endDate}
                  </Typography>
                  <Typography variant="body1" sx={{ mt: 1, lineHeight: 1.6 }}>
                    {experience.description}
                  </Typography>
                </Box>
              </Box>
            )}

            {/* Projects */}
            {projects.filter(project => project.title.trim()).length > 0 && (
              <Box sx={{ mb: 4 }}>
                <Typography variant="h4" sx={{ 
                  color: '#2c3e50', 
                  borderBottom: '2px solid #667eea', 
                  pb: 1, 
                  mb: 2 
                }}>
                  Projects
                </Typography>
                {projects.filter(project => project.title.trim()).map((project, index) => (
                  <Box key={index} sx={{ mb: 3 }}>
                    <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                      {project.title}
                    </Typography>
                    <Typography variant="body2" sx={{ color: '#667eea', fontWeight: 'bold' }}>
                      Tech Stack: {project.techStack}
                    </Typography>
                    <Typography variant="body1" sx={{ mt: 1, lineHeight: 1.6 }}>
                      {project.description}
                    </Typography>
                    {project.link && (
                      <Typography variant="body2" sx={{ color: '#1976d2' }}>
                        Link: {project.link}
                      </Typography>
                    )}
                  </Box>
                ))}
              </Box>
            )}

            {/* Education */}
            {education.degree && (
              <Box sx={{ mb: 4 }}>
                <Typography variant="h4" sx={{ 
                  color: '#2c3e50', 
                  borderBottom: '2px solid #667eea', 
                  pb: 1, 
                  mb: 2 
                }}>
                  Education
                </Typography>
                <Box>
                  <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                    {education.degree} in {education.field}
                  </Typography>
                  <Typography variant="body1" sx={{ color: '#667eea', fontWeight: 'bold' }}>
                    {education.school}, {education.location}
                  </Typography>
                  <Typography variant="body1">
                    Graduated: {education.month} {education.year}
                  </Typography>
                </Box>
              </Box>
            )}

            {/* Achievements */}
            {achievements.filter(achievement => achievement.trim()).length > 0 && (
              <Box>
                <Typography variant="h4" sx={{ 
                  color: '#2c3e50', 
                  borderBottom: '2px solid #667eea', 
                  pb: 1, 
                  mb: 2 
                }}>
                  Achievements
                </Typography>
                {achievements.filter(achievement => achievement.trim()).map((achievement, index) => (
                  <Typography key={index} variant="body1" sx={{ mb: 1 }}>
                    • {achievement}
                  </Typography>
                ))}
              </Box>
            )}
          </Box>
        </Box>
      </Box>
    );
  }

  // Creative Modern Template
  return (
    <Box className="resume-preview creative-template">
      <Box sx={{ display: 'flex', minHeight: '100vh' }}>
        {/* Sidebar */}
        <Box sx={{ 
          width: '35%', 
          background: 'linear-gradient(135deg, #667eea, #764ba2)', 
          color: 'white', 
          p: 3 
        }}>
          {/* Profile Section */}
          <Box sx={{ textAlign: 'center', mb: 4 }}>
            {personal.photo && (
              <Avatar
                src={personal.photo}
                sx={{ width: 140, height: 140, mx: 'auto', mb: 2 }}
              />
            )}
            <Typography variant="h4" sx={{ fontWeight: 'bold', mb: 1 }}>
              {fullName}
            </Typography>
            <Typography variant="h6" sx={{ opacity: 0.9 }}>
              {experience.position || 'Creative Professional'}
            </Typography>
          </Box>

          {/* Contact Info */}
          <Box sx={{ mb: 4 }}>
            <Typography variant="h5" sx={{ 
              mb: 2, 
              borderBottom: '2px solid white', 
              pb: 1,
              fontWeight: 'bold'
            }}>
              Contact Info
            </Typography>
            {personal.email && (
              <Typography variant="body1" sx={{ mb: 1 }}>📧 {personal.email}</Typography>
            )}
            {personal.phone && (
              <Typography variant="body1" sx={{ mb: 1 }}>📱 {personal.phone}</Typography>
            )}
            {personal.city && personal.country && (
              <Typography variant="body1" sx={{ mb: 1 }}>
                🌍 {personal.city}, {personal.country}
              </Typography>
            )}
            {personal.additionalLinks && personal.additionalLinks.length > 0 && (
              personal.additionalLinks.map((link, index) => (
                <Typography key={index} variant="body1" sx={{ mb: 1 }}>
                  💼 {link.label}
                </Typography>
              ))
            )}
          </Box>

          {/* Core Skills */}
          {skills.filter(skill => skill.trim()).length > 0 && (
            <Box>
              <Typography variant="h5" sx={{ 
                mb: 2, 
                borderBottom: '2px solid white', 
                pb: 1,
                fontWeight: 'bold'
              }}>
                Core Skills
              </Typography>
              {skills.filter(skill => skill.trim()).map((skill, index) => (
                <Box key={index} sx={{ mb: 1, p: 1, backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: 1 }}>
                  <Typography variant="body1">{skill}</Typography>
                </Box>
              ))}
            </Box>
          )}
        </Box>

        {/* Main Content */}
        <Box sx={{ flex: 1, p: 4, backgroundColor: 'white' }}>
          {/* Header */}
          <Box sx={{ textAlign: 'center', mb: 4 }}>
            <Typography variant="h2" sx={{ 
              color: '#2c3e50', 
              fontWeight: 'bold',
              mb: 1
            }}>
              {fullName}
            </Typography>
            <Typography variant="h5" sx={{ color: '#667eea' }}>
              {experience.position || 'Creative Professional'}
            </Typography>
          </Box>

          {/* Professional Experience */}
          {experience.position && (
            <Box sx={{ mb: 4 }}>
              <Typography variant="h4" sx={{ 
                color: '#2c3e50', 
                borderBottom: '2px solid #667eea', 
                pb: 1, 
                mb: 3 
              }}>
                Professional Experience
              </Typography>
              <Box sx={{ mb: 3 }}>
                <Typography variant="h5" sx={{ color: '#2c3e50', fontWeight: 'bold' }}>
                  {experience.position}
                </Typography>
                <Typography variant="h6" sx={{ color: '#667eea', fontWeight: 'bold' }}>
                  {experience.company} | {experience.startDate} - {experience.endDate}
                </Typography>
                <Typography variant="body1" sx={{ mt: 1, lineHeight: 1.8 }}>
                  {experience.description}
                </Typography>
              </Box>
            </Box>
          )}

          {/* Projects */}
          {projects.filter(project => project.title.trim()).length > 0 && (
            <Box sx={{ mb: 4 }}>
              <Typography variant="h4" sx={{ 
                color: '#2c3e50', 
                borderBottom: '2px solid #667eea', 
                pb: 1, 
                mb: 3 
              }}>
                Featured Projects
              </Typography>
              {projects.filter(project => project.title.trim()).map((project, index) => (
                <Box key={index} sx={{ mb: 3 }}>
                  <Typography variant="h5" sx={{ color: '#2c3e50', fontWeight: 'bold' }}>
                    {project.title}
                  </Typography>
                  <Typography variant="body1" sx={{ color: '#667eea', fontWeight: 'bold' }}>
                    {project.techStack}
                  </Typography>
                  <Typography variant="body1" sx={{ mt: 1, lineHeight: 1.8 }}>
                    {project.description}
                  </Typography>
                  {project.link && (
                    <Typography variant="body2" sx={{ color: '#1976d2', mt: 1 }}>
                      Project Link: {project.link}
                    </Typography>
                  )}
                </Box>
              ))}
            </Box>
          )}

          {/* Education */}
          {education.degree && (
            <Box sx={{ mb: 4 }}>
              <Typography variant="h4" sx={{ 
                color: '#2c3e50', 
                borderBottom: '2px solid #667eea', 
                pb: 1, 
                mb: 3 
              }}>
                Education
              </Typography>
              <Box>
                <Typography variant="h5" sx={{ color: '#2c3e50', fontWeight: 'bold' }}>
                  {education.degree}
                </Typography>
                <Typography variant="h6" sx={{ color: '#667eea', fontWeight: 'bold' }}>
                  {education.school} | {education.month} {education.year}
                </Typography>
                <Typography variant="body1">
                  Field of Study: {education.field}
                </Typography>
              </Box>
            </Box>
          )}

          {/* Achievements */}
          {achievements.filter(achievement => achievement.trim()).length > 0 && (
            <Box>
              <Typography variant="h4" sx={{ 
                color: '#2c3e50', 
                borderBottom: '2px solid #667eea', 
                pb: 1, 
                mb: 3 
              }}>
                Key Achievements
              </Typography>
              {achievements.filter(achievement => achievement.trim()).map((achievement, index) => (
                <Box key={index} sx={{ mb: 2 }}>
                  <Typography variant="body1" sx={{ 
                    display: 'flex', 
                    alignItems: 'center',
                    '&:before': {
                      content: '"🏆"',
                      mr: 1
                    }
                  }}>
                    {achievement}
                  </Typography>
                </Box>
              ))}
            </Box>
          )}
        </Box>
      </Box>
    </Box>
  );
}

export default ResumePreview;
