import { Link } from "react-router-dom";
import { Box } from "@mui/material";
import Navbar from "../../Navbar"; // Adjust path if Navbar is moved
import resumeImage from "../../assets/resumephoto.png";
import fastIcon from "../../assets/fast.svg";
import planIcon from "../../assets/plan.svg";
import paymentIcon from "../../assets/payment.svg";
import designIcon from "../../assets/design.svg";
import "./Home.css";

function Home() {
  return (
    <Box sx={{ minHeight: "100vh" }}>
      {/* Navbar at top */}
      <Navbar />

      <div className="home-container">
        <div className="home-content">
          <div className="home-text">
            <h1>Create professional resumes in just a few clicks.</h1>
            <p>
              Build stunning resumes with our easy-to-use resume builder.
              Choose from professional templates and download instantly.
            </p>

            {/* Advantages Section */}
            <div className="advantages">
              <h3>Why Choose Our Resume Builder?</h3>
              <ul className="advantages-list">
                <li>Simple and intuitive interface to build your resume quickly.</li>
                <li>Create stunning resumes in minutes with modern templates.</li>
                <li>Download your resume instantly as a polished PDF file.</li>
                <li>Get smart keyword suggestions to optimize your resume.</li>
                <li>Choose from a variety of modern and creative templates.</li>
                <li>Your progress is always saved. Resume editing anytime.</li>
              </ul>
            </div>

            <div className="home-buttons">
              <Link to="/register" className="home-btn">
                Get Started Free
              </Link>
              <Link to="/login" className="home-btn">
                Login
              </Link>
            </div>
          </div>

          <div className="home-image">
            <img src={resumeImage} alt="Resume Preview" />
          </div>
        </div>

        {/* Stats Section */}
        <div className="stats-section">
          <div className="stats-box">
            <h3>50,000+</h3>
            <p>People have already built their resumes</p>
          </div>
          <div className="stats-box">
            <h3>4.8/5</h3>
            <p>Based on thousands of user reviews</p>
          </div>
          <div className="stats-box">
            <h3>100+</h3>
            <p>Professional templates available</p>
          </div>
        </div>

        {/* How It Works Section */}
        <div className="how-it-works">
          <h2>How It Works</h2>
          <p>Follow these simple steps to create your resume:</p>

          <div className="steps-section">
            <div className="step-box">
              <h4>Step 1</h4>
              <h5>Fill Your Details</h5>
              <p>Fill out your details in 6 easy steps</p>
            </div>

            <div className="step-box">
              <h4>Step 2</h4>
              <h5>Choose Template</h5>
              <p>Choose a template from provided templates</p>
            </div>

            <div className="step-box">
              <h4>Step 3</h4>
              <h5>Download Resume</h5>
              <p>That's it! Now you can download your resume in pdf form</p>
            </div>
          </div>
        </div>

        {/* Features Section */}
        <div className="features12">
          <h1>Features</h1>
        </div>

        <div className="features-section">
          <div className="feature-box">
            <h3>🚀 Fast & Easy</h3>
            <p>
              Create professional resumes in under 10 minutes with our
              streamlined process.
            </p>
          </div>

          <div className="feature-box">
            <h3>🎨 Beautiful Templates</h3>
            <p>Choose from dozens of professionally designed templates that recruiters love.</p>
          </div>

          <div className="feature-box">
            <h3>📱 Mobile Friendly</h3>
            <p>Build and edit your resume on any device - desktop, tablet, or phone.</p>
          </div>

          <div className="feature-box">
            <h3>💾 Auto-Save</h3>
            <p>Never lose your progress. Everything is saved automatically as you type.</p>
          </div>
        </div>

        {/* Additional Sections */}
        <div className="fast-section">
          <div className="fast-text">
            <h2>Build Resume in 10 Minutes</h2>
            <p>With our easy to use services you can build your resume in less than 10 minutes</p>
          </div>
          <div className="fast-image">
            <img src={fastIcon} alt="Fast Resume Building" />
          </div>
        </div>

        <div className="plan-section">
          <div className="plan-image">
            <img src={planIcon} alt="Template Selection" />
          </div>
          <div className="plan-text">
            <h2>Multiple Templates Available</h2>
            <p>We provide multiple ready to use templates to speed up resume building process</p>
          </div>
        </div>

        <div className="payment-section">
          <div className="payment-text">
            <h2>Completely Free Service</h2>
            <p>We do not charge you any money for our services.</p>
            <p>But we encourage you to donate; it keeps our services running.</p>
          </div>
          <div className="payment-image">
            <img src={paymentIcon} alt="Free Service" />
          </div>
        </div>

        <div className="design-section">
          <div className="design-image">
            <img src={designIcon} alt="Custom Design" />
          </div>
          <div className="design-text">
            <h2>Customizable Design</h2>
            <p>With our easy to use services you can create resume best suited to your needs.</p>
          </div>
        </div>

        {/* Contact Section */}
        <div className="contact-section">
          <h2>Ready to Get Started?</h2>
          <p>Join thousands of users who have already built their professional resumes</p>
          <div className="home-buttons">
            <Link to="/register" className="home-btn">Create Resume Now</Link>
          </div>
        </div>

        {/* Footer */}
        <div className="footer">
          <p>&copy; 2024 ResumeBuilder Pro. All rights reserved. | Built with ❤️ for job seekers worldwide</p>
        </div>
      </div>
    </Box>
  );
}

export default Home;
