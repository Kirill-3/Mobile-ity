import React from 'react';
// import './Footer.css'; // Removed this line to fix the error

/**
 * @file footer.jsx
 * @description The site-wide footer component containing branding, navigation links, and contact information.
 * This component uses internal CSS injection to ensure styling consistency without external dependencies.
 */

/**
 * Footer Component
 * @description Displays the persistent page footer including the mission statement,
 * quick navigation links, contact details, and a dynamic copyright year.
 * * @component
 * @returns {JSX.Element} The rendered footer DOM element containing styles and layout.
 */
function Footer() {
  /**
   * Calculates the current year for the copyright notice.
   * Ensures the footer date is always up-to-date without manual intervention.
   * @type {number}
   */
  const currentYear = new Date().getFullYear();

  /**
   * Internal CSS styles defined as a template string.
   * Injected via a <style> tag to keep the component self-contained.
   * @type {string}
   */
  const styles = `
    .site-footer {
      background-color: #000000;
      color: #ecf0f1;
      padding: 40px 20px;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
      margin-top: auto;
      width: 100%;
      box-sizing: border-box;
    }

    .footer-content {
      display: flex;
      flex-wrap: wrap;
      justify-content: space-around;
      max-width: 1200px;
      margin: 0 auto;
      padding-bottom: 20px;
    }

    .footer-section {
      flex: 1;
      min-width: 250px;
      margin: 15px;
    }

    .footer-title {
      color: #ffffff;
      font-size: 1.2rem;
      margin-bottom: 15px;
      border-bottom: 1px solid #3498db;
      padding-bottom: 5px;
      display: inline-block;
    }

    .footer-section p {
      color: #bdc3c7;
      line-height: 1.6;
    }

    .footer-section.links ul {
      list-style: none;
      padding: 0;
    }

    .footer-section.links ul li {
      margin-bottom: 10px;
    }

    .footer-section.links a,
    .footer-section.contact span {
      color: #ecf0f1;
      text-decoration: none;
      transition: color 0.3s ease;
    }

    .footer-section.links a:hover,
    .footer-section.links a:focus {
      color: #3498db;
      outline: 1px dashed #3498db;
    }

    .footer-bottom {
      text-align: center;
      padding-top: 20px;
      border-top: 1px solid #34495e;
      color: #bdc3c7;
      font-size: 0.9rem;
    }
  `;

  return (
    <>
      {/* Inject styles directly into the DOM for this component */}
      <style>{styles}</style>
      <footer className="site-footer">
        <div className="footer-content">
          {/* Section 1: Brand & Mission */}
          <div className="footer-section about">
            <h3 className="footer-title">Mobile-ity Game Platform</h3>
            <p>
              Helping players with disabilities find mobile games
              that are right for them.
            </p>
          </div>

          {/* Section 2: Navigation Links */}
          <div className="footer-section links">
            <h3 className="footer-title">Quick Links</h3>
            <ul>
              <li><a href="#">About Us</a></li>
              <li><a href="#">Contact</a></li>
              <li><a href="#">Privacy Policy</a></li>
              <li><a href="#">Accessibility Statement</a></li>
            </ul>
          </div>

          {/* Section 3: Contact Info */}
          <div className="footer-section contact">
            <h3 className="footer-title">Contact Us</h3>
            <p>Email: inquiries@mobile-ity.com</p>
          </div>
        </div>

        {/* Bottom Bar: Copyright */}
        <div className="footer-bottom">
          &copy; {currentYear} Mobile-ity | All Rights Reserved
        </div>
      </footer>
    </>
  );
}

export default Footer;