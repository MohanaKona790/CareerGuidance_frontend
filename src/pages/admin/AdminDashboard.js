import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getAdminDashboard } from '../../services/api';
import './AdminDashboard.css';

const STATUS_BADGE = { pending:'badge-warning',confirmed:'badge-primary',completed:'badge-success',cancelled:'badge-danger',no_show:'badge-gray' };

const AdminDashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getAdminDashboard().then(r => setData(r.data.data)).catch(() => {}).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="page-content"><div className="container"><div className="spinner" /></div></div>;
  if (!data) return null;

  const { stats, recent_sessions, top_counsellors } = data;
  const fmtDate = d => new Date(d).toLocaleDateString('en-IN', { day:'numeric', month:'short', year:'numeric' });

  return (
    <div className="page-content">
      <div className="container">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1>Admin Dashboard</h1>
            <p className="text-gray text-sm mt-1">Platform overview and management</p>
          </div>
          <div className="flex gap-3">
            <Link to="/admin/counsellors" className="btn btn-primary">+ Add Counsellor</Link>
          </div>
        </div>

        {/* Stats */}
        <div className="stats-grid admin-stats">
          <div className="stat-box"><div className="stat-value">{stats.total_students}</div><div className="stat-label">Students</div></div>
          <div className="stat-box blue"><div className="stat-value">{stats.total_counsellors}</div><div className="stat-label">Counsellors</div></div>
          <div className="stat-box green"><div className="stat-value">{stats.total_sessions}</div><div className="stat-label">Total Sessions</div></div>
          <div className="stat-box yellow"><div className="stat-value">{stats.pending_sessions}</div><div className="stat-label">Pending</div></div>
        </div>

        <div className="admin-grid">
          {/* Session Status Breakdown */}
          <div className="card">
            <h3 className="mb-4">Session Status Overview</h3>
            <div className="status-overview">
              {[
                { label:'Confirmed', value: stats.confirmed_sessions, cls:'badge-primary' },
                { label:'Completed', value: stats.completed_sessions, cls:'badge-success' },
                { label:'Pending', value: stats.pending_sessions, cls:'badge-warning' },
                { label:'Cancelled', value: stats.cancelled_sessions, cls:'badge-danger' },
              ].map(s => (
                <div key={s.label} className="status-bar-item">
                  <div className="flex justify-between items-center mb-2">
                    <span className={`badge ${s.cls}`}>{s.label}</span>
                    <strong>{s.value}</strong>
                  </div>
                  <div className="progress-bar-thin">
                    <div className="progress-fill" style={{ width: stats.total_sessions ? `${(s.value/stats.total_sessions)*100}%` : '0%' }} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Top Counsellors */}
          <div className="card">
            <div className="flex justify-between items-center mb-4">
              <h3>Top Counsellors</h3>
              <Link to="/admin/counsellors" className="text-sm text-primary font-600">View all →</Link>
            </div>
            {top_counsellors.map((c, i) => (
              <div key={i} className="top-counsellor-row">
                <div className="tc-rank">#{i+1}</div>
                <div className="tc-avatar">{c.name?.[0]}</div>
                <div className="tc-info">
                  <p className="font-600 text-sm">{c.name}</p>
                  <p className="text-xs text-gray">{c.specialization}</p>
                </div>
                <div className="tc-stats">
                  <span>⭐ {parseFloat(c.rating||0).toFixed(1)}</span>
                  <span>{c.total_sessions} sessions</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Sessions */}
        <div className="card mt-6">
          <div className="flex justify-between items-center mb-4">
            <h3>Recent Sessions</h3>
            <Link to="/admin/sessions" className="text-sm text-primary font-600">View all →</Link>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Student</th><th>Counsellor</th><th>Date</th>
                  <th>Type</th><th>Status</th>
                </tr>
              </thead>
              <tbody>
                {recent_sessions.map(s => (
                  <tr key={s.id}>
                    <td><strong>{s.student_name}</strong></td>
                    <td>{s.counsellor_name}</td>
                    <td>{fmtDate(s.session_date)}</td>
                    <td><span className="badge badge-gray">{(s.session_type||'').replace(/_/g,' ')}</span></td>
                    <td><span className={`badge ${STATUS_BADGE[s.status]}`}>{s.status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
