import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getStudentSessions } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import './StudentDashboard.css';

const STATUS_BADGE = {
  pending: 'badge-warning', confirmed: 'badge-primary',
  completed: 'badge-success', cancelled: 'badge-danger', no_show: 'badge-gray'
};

const StudentDashboard = () => {
  const { user } = useAuth();
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getStudentSessions().then(r => setSessions(r.data.data)).catch(() => {}).finally(() => setLoading(false));
    // Auto-refresh every 60s to pick up new meet links
    const iv = setInterval(() => {
      getStudentSessions().then(r => setSessions(r.data.data)).catch(() => {});
    }, 60000);
    return () => clearInterval(iv);
  }, []);

  const upcoming = sessions.filter(s => ['pending','confirmed'].includes(s.status));
  const completed = sessions.filter(s => s.status === 'completed');
  const profile = user?.profile;

  const fmtDate = (d) => new Date(d).toLocaleDateString('en-IN', { weekday:'short', day:'numeric', month:'short', year:'numeric' });
  const fmtTime = (t) => { const [h,m] = t.split(':'); const hr = parseInt(h); return `${hr > 12 ? hr-12 : hr}:${m} ${hr >= 12 ? 'PM' : 'AM'}`; };

  return (
    <div className="page-content">
      <div className="container">
        {/* Welcome Banner */}
        <div className="welcome-banner">
          <div className="welcome-left">
            <div className="welcome-avatar">{user?.name?.[0]}</div>
            <div>
              <h1>Hello, {user?.name?.split(' ')[0]}! 👋</h1>
              <p>{profile?.current_class}{profile?.stream ? ` · ${profile.stream}` : ''}{profile?.school_college ? ` · ${profile.school_college}` : ''}</p>
            </div>
          </div>
          <Link to="/student/counsellors" className="btn btn-primary btn-lg">+ Book a Session</Link>
        </div>

        {/* Stats */}
        <div className="stats-grid">
          <div className="stat-box"><div className="stat-value">{sessions.length}</div><div className="stat-label">Total Sessions</div></div>
          <div className="stat-box blue"><div className="stat-value">{upcoming.length}</div><div className="stat-label">Upcoming</div></div>
          <div className="stat-box green"><div className="stat-value">{completed.length}</div><div className="stat-label">Completed</div></div>
          <div className="stat-box yellow"><div className="stat-value">{sessions.filter(s=>s.visible_meet_link).length}</div><div className="stat-label">Meet Links</div></div>
        </div>

        <div className="dash-grid">
          {/* Upcoming Sessions */}
          <div>
            <div className="section-head">
              <h2>Upcoming Sessions</h2>
              <Link to="/student/sessions" className="view-all">View all →</Link>
            </div>
            {loading ? <div className="spinner" /> : upcoming.length === 0 ? (
              <div className="card empty-card">
                <div className="empty-state">
                  <div className="empty-icon">📅</div>
                  <h3>No upcoming sessions</h3>
                  <p>Book a session with a counsellor to get started</p>
                  <Link to="/student/counsellors" className="btn btn-primary">Find Counsellors</Link>
                </div>
              </div>
            ) : upcoming.map(s => (
              <div key={s.id} className="session-card card">
                <div className="session-card-header">
                  <div className="session-avatar">{s.counsellor_name?.[0]}</div>
                  <div>
                    <h4>{s.counsellor_name}</h4>
                    <p className="text-sm text-gray">{s.specialization}</p>
                  </div>
                  <span className={`badge ${STATUS_BADGE[s.status]}`}>{s.status.charAt(0).toUpperCase()+s.status.slice(1)}</span>
                </div>
                <div className="session-meta">
                  <span>📅 {fmtDate(s.session_date)}</span>
                  <span>🕐 {fmtTime(s.session_time)}</span>
                  <span>📋 {s.session_type?.replace(/_/g,' ')}</span>
                </div>
                {s.visible_meet_link && (
                  <div className="meet-link-box">
                    <div className="meet-link-icon">🎯</div>
                    <div>
                      <p className="meet-link-title">Meeting Link Available!</p>
                      <a href={s.visible_meet_link} target="_blank" rel="noreferrer" className="btn btn-success btn-sm mt-2">
                        Join Google Meet →
                      </a>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Profile Completeness */}
          <div>
            <div className="section-head"><h2>My Profile</h2><Link to="/student/profile" className="view-all">Edit →</Link></div>
            <div className="card profile-widget">
              {[
                { label: 'Class', value: profile?.current_class },
                { label: 'Stream', value: profile?.stream },
                { label: 'School', value: profile?.school_college },
                { label: 'City', value: profile?.city },
                { label: 'Interests', value: profile?.interests?.split(',').slice(0,3).join(', ') },
                { label: 'Career Goal', value: profile?.career_goals?.slice(0,60) + (profile?.career_goals?.length > 60 ? '...' : '') },
              ].map(item => (
                <div key={item.label} className="profile-row">
                  <span className="profile-label">{item.label}</span>
                  <span className="profile-value">{item.value || <em className="text-gray">Not set</em>}</span>
                </div>
              ))}
              <Link to="/student/profile" className="btn btn-outline btn-full mt-4">Update Profile</Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StudentDashboard;
