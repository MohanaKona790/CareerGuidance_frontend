import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getCounsellors } from '../../services/api';
import './Home.css';

const INTERESTS = ['Engineering','Medicine','Law','Commerce','Arts & Design','Architecture','Government Services','Research & Science','Management','Journalism'];

const Home = () => {
  const [counsellors, setCounsellors] = useState([]);

  useEffect(() => {
    getCounsellors().then(r => setCounsellors(r.data.data.slice(0,3))).catch(() => {});
  }, []);

  return (
    <div className="home">
      {/* HERO */}
      <section className="hero-section">
        <div className="hero-bg">
          <div className="hero-blob blob-1" />
          <div className="hero-blob blob-2" />
        </div>
        <div className="container hero-content">
          <div className="hero-pill">🎓 India's Trusted Student Counselling Platform</div>
          <h1 className="hero-title">
            Discover Your Path with<br />
            <em className="hero-italic">Expert Guidance</em>
          </h1>
          <p className="hero-sub">
            Connect with certified counsellors who help you choose the right stream, career, and college.
            Get personalized advice based on your interests, strengths, and goals.
          </p>
          <div className="hero-cta">
            <Link to="/register" className="btn btn-primary btn-xl">Start Your Journey →</Link>
            <Link to="/counsellors" className="btn btn-outline-gray btn-xl">Meet Our Counsellors</Link>
          </div>
          <div className="hero-trust">
            <div className="trust-item"><strong>2,000+</strong><span>Students Guided</span></div>
            <div className="trust-sep" />
            <div className="trust-item"><strong>15+</strong><span>Expert Counsellors</span></div>
            <div className="trust-sep" />
            <div className="trust-item"><strong>4.8★</strong><span>Average Rating</span></div>
            <div className="trust-sep" />
            <div className="trust-item"><strong>95%</strong><span>Satisfaction Rate</span></div>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="section section-white">
        <div className="container">
          <div className="section-header">
            <div className="section-pill">Simple Process</div>
            <h2>How GuidanceHub Works</h2>
            <p>Get expert counselling in three easy steps</p>
          </div>
          <div className="steps-grid">
            {[
              { step:'01', icon:'📝', title:'Create Your Profile', desc:'Register and tell us about your interests, academic background, and career aspirations.' },
              { step:'02', icon:'👤', title:'Choose a Counsellor', desc:'Browse expert counsellors filtered by specialization, rating, and availability.' },
              { step:'03', icon:'🎯', title:'Book & Get Guided', desc:'Book a session, receive a Google Meet link, and get personalized career guidance.' }
            ].map(s => (
              <div key={s.step} className="step-card card">
                <div className="step-number">{s.step}</div>
                <div className="step-icon">{s.icon}</div>
                <h3>{s.title}</h3>
                <p>{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* INTERESTS */}
      <section className="section section-light">
        <div className="container">
          <div className="section-header">
            <div className="section-pill">Explore Careers</div>
            <h2>Guidance for Every Interest</h2>
          </div>
          <div className="interests-grid">
            {INTERESTS.map(i => (
              <Link key={i} to={`/register`} className="interest-chip">{i}</Link>
            ))}
          </div>
        </div>
      </section>

      {/* COUNSELLORS PREVIEW */}
      {counsellors.length > 0 && (
        <section className="section section-white">
          <div className="container">
            <div className="section-header">
              <div className="section-pill">Our Team</div>
              <h2>Meet Our Expert Counsellors</h2>
              <p>Certified professionals dedicated to your success</p>
            </div>
            <div className="grid-3">
              {counsellors.map(c => (
                <div key={c.id} className="card counsellor-preview-card card-hover">
                  <div className="cp-avatar">{c.name?.[0]}</div>
                  <h3>{c.name}</h3>
                  <p className="cp-spec">{c.specialization}</p>
                  <p className="cp-exp">{c.experience_years} years experience</p>
                  <div className="cp-rating">
                    {'★'.repeat(Math.round(c.rating))}{'☆'.repeat(5-Math.round(c.rating))}
                    <span>{parseFloat(c.rating).toFixed(1)}</span>
                  </div>
                  <div className="cp-tags">
                    {(c.areas_of_expertise || '').split(',').slice(0,3).map(t => (
                      <span key={t} className="badge badge-primary">{t.trim()}</span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
            <div className="text-center mt-8">
              <Link to="/counsellors" className="btn btn-outline">View All Counsellors →</Link>
            </div>
          </div>
        </section>
      )}

      {/* CTA BANNER */}
      <section className="section cta-banner">
        <div className="container">
          <div className="cta-inner">
            <div>
              <h2>Ready to Shape Your Future?</h2>
              <p>Join thousands of students who found their right path with GuidanceHub.</p>
            </div>
            <Link to="/register" className="btn btn-primary btn-xl">Get Started Free</Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
