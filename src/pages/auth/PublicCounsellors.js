import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getCounsellors } from '../../services/api';
import './PublicCounsellors.css';

const PublicCounsellors = () => {
  const [counsellors, setCounsellors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    getCounsellors().then(r => setCounsellors(r.data.data)).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const filtered = counsellors.filter(c =>
    !search ||
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    (c.specialization || '').toLowerCase().includes(search.toLowerCase()) ||
    (c.areas_of_expertise || '').toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="page-content">
      <div className="container">
        <div className="pc-header">
          <h1>Our Expert Counsellors</h1>
          <p className="text-gray">Certified professionals dedicated to guiding your academic and career journey</p>
          <input className="form-input pc-search" placeholder="🔍 Search by name or specialization..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>

        {loading ? <div className="spinner" /> : (
          <div className="pc-grid">
            {filtered.map(c => (
              <div key={c.id} className="pc-card card card-hover">
                <div className="pc-card-header">
                  <div className="pc-avatar">{c.name?.[0]}</div>
                  <div>
                    <h3>{c.name}</h3>
                    <p className="text-primary text-sm font-600">{c.specialization}</p>
                    <p className="text-gray text-xs">{c.qualification}</p>
                  </div>
                  <span className={`badge ${c.availability_status==='available'?'badge-success':c.availability_status==='busy'?'badge-warning':'badge-gray'}`}>
                    {c.availability_status}
                  </span>
                </div>
                <div className="pc-stats">
                  <div><strong>⭐ {parseFloat(c.rating||0).toFixed(1)}</strong><span>Rating</span></div>
                  <div><strong>{c.experience_years}+</strong><span>Years</span></div>
                  <div><strong>{c.total_sessions}</strong><span>Sessions</span></div>
                </div>
                {c.bio && <p className="pc-bio">{c.bio.slice(0,120)}{c.bio.length > 120 ? '...' : ''}</p>}
                <div className="pc-langs"><strong>Languages:</strong> {c.languages}</div>
                <div className="pc-tags">
                  {(c.areas_of_expertise || '').split(',').slice(0, 4).map(t => (
                    <span key={t} className="badge badge-primary">{t.trim()}</span>
                  ))}
                </div>
                <Link to="/register" className="btn btn-primary btn-full mt-4">Book a Session →</Link>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default PublicCounsellors;
