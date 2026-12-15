import React, { useState, useEffect } from 'react';
import './About.css';

const About = () => {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth <= 768);
    };

    checkMobile();
    window.addEventListener('resize', checkMobile);

    return () => {
      window.removeEventListener('resize', checkMobile);
    };
  }, []);

  const handleScrollToPortfolio = () => {
    const scrollDistance = isMobile ? 600 : 800;

    window.scrollBy({
      top: scrollDistance,
      behavior: 'smooth',
    });
  };

  return (
    <section id="about" className="section">
      <div className="about-container">
        <div className="about-content">
          {/* Profile - ID Card Lanyard */}
          <div className="profile-section">
            <div className="lanyard">
              {/* Tali */}
              <div className="lanyard-strap">
                <span className="strap-text">
                  ALDI • DESIGNER • ALDI • DESIGNER • ALDI • DESIGNER
                </span>
              </div>

              {/* Pengait */}
              <div className="lanyard-clip"></div>

              {/* Kartu */}
              <div className="id-card">
                <div className="id-card-hole"></div>

                <div className="id-card-header">
                  <span>CREATIVE ID</span>
                </div>

                <div className="id-card-photo">
                  <img
                    src={process.env.PUBLIC_URL + '/pfp.jpg'}
                    alt="Aldi Beneditc Purba"
                    loading="lazy"
                  />
                </div>

                <div className="id-card-body">
                  <h3>ALDI BENEDITC PURBA</h3>
                  <p>Character Designer</p>
                  <span className="id-number">ID: 2026-ABP-001</span>
                </div>

                <div className="id-card-barcode"></div>
              </div>
            </div>
          </div>

          {/* Personal Information */}
          <div className="info-section">
            <div className="name-header">
              <h1>ALDI BENEDITC PURBA</h1>

              <div className="roles">
                <p>Character Designer / Illustrator</p>
                <p>Graphic Designer</p>
                <p>Web &amp; AI Enthusiast</p>
              </div>
            </div>

            {/* Description */}
            <div className="description">
              <p>
                I am an undergraduate student from Medan State Polytechnic
                majoring in Computer Engineering and Informatics and Software
                Engineering Technology study program, still practicing using
                PHP, CSS, SQL, and HTML programming languages and experienced
                in using Design and Illustration software as a freelance
                illustrator through various media.
              </p>
            </div>

            {/* Contact Information */}
            <div className="contact-info">
              <div className="contact-item">
                <span className="contact-label">Location:</span>
                <span>Medan, Indonesia</span>
              </div>

              <div className="contact-item">
                <span className="contact-label">Contact:</span>
                <span>aldipurba141@gmail.com</span>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="about-buttons">
              <button
                type="button"
                className="portfolio-btn"
                onClick={handleScrollToPortfolio}
              >
                VIEW PORTFOLIO
              </button>

              <a
                className="portfolio-btn cv-btn"
                href="https://drive.google.com/drive/folders/1QrLjfCsN59rc-dwZKnvdPeoX1SiwoQCM?usp=sharing"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="View CV on Google Drive"
              >
                VIEW CV
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default About;