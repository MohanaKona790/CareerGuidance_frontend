import React from 'react';
import { Link } from 'react-router-dom';
import './Footer.css';

const Footer = () => (
  <footer className="footer">
    <div className="container footer-grid">
      <div className="footer-brand-col">
        <div className="footer-brand">
          <div className="brand-logo-sm">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
          </div>
          GuidanceHub
        </div>
        <p>Empowering students to make informed decisions about their career and academic journey through personalized counselling.</p>
      </div>
      <div>
        <h4>Students</h4>
        <Link to="/register">Register Free</Link>
        <Link to="/student/counsellors">Find Counsellor</Link>
        <Link to="/student/sessions">My Sessions</Link>
      </div>
      <div>
        <h4>Platform</h4>
        <Link to="/counsellors">Our Counsellors</Link>
        <Link to="/about">About Us</Link>
        <Link to="/login">Login</Link>
      </div>
      <div>
        <h4>Contact</h4>
        <span>support@guidancehub.in</span>
        <span>+91 98765 43210</span>
        <span>Mon–Sat, 9AM–6PM IST</span>
      </div>
    </div>
    <div className="footer-bottom">
      <p>© {new Date().getFullYear()} GuidanceHub. All rights reserved.</p>
    </div>
  </footer>
);

export default Footer;
