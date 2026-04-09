import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getStudentSessions, submitFeedback } from '../../services/api';
import { toast } from 'react-toastify';
import './StudentSessions.css';

const STATUS_BADGE = {
  pending:'badge-warning', confirmed:'badge-primary',
  completed:'badge-success', cancelled:'badge-danger', no_show:'badge-gray'
};
const TABS = ['all','pending','confirmed','completed','cancelled'];

const StudentSessions = () => {
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('all');
  const [feedbackModal, setFeedbackModal] = useState(null);
  const [feedbackData, setFeedbackData] = useState({ rating: 5, comment: '' });
  const [submitting, setSubmitting] = useState(false);

  const load = () => {
    setLoading(true);
    getStudentSessions().then(r => setSessions(r.data.data)).catch(() => {}).finally(() => setLoading(false));
  };

  useEffect(() => { load(); const iv = setInterval(load, 30000); return () => clearInterval(iv); }, []);

  const filtered = tab === 'all' ? sessions : sessions.filter(s => s.status === tab);

  const fmtDate = (d) => new Date(d).toLocaleDateString('en-IN', { weekday:'short', day:'numeric', month:'long', year:'numeric' });
  const fmtTime = (t) => { const [h,m] = t.split(':'); const hr=parseInt(h); return `${hr>12?hr-12:hr}:${m} ${hr>=12?'PM':'AM'}`; };

  const handleFeedback = async () => {
    setSubmitting(true);
    try {
      await submitFeedback(feedbackModal.id, feedbackData);
      toast.success('Thank you for your feedback!');
      setFeedbackModal(null);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit.');
    } finally { setSubmitting(false); }
  };

  return (
    <div className="page-content">
      <div className="container">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1>My Sessions</h1>
            <p className="text-gray text-sm mt-1">{sessions.length} total sessions</p>
          </div>
          <Link to="/student/counsellors" className="btn btn-primary">+ Book New Session</Link>
        </div>

        {/* Tabs */}
        <div className="session-tabs">
          {TABS.map(t => (
            <button key={t} className={`tab-btn ${tab===t?'active':''}`} onClick={() => setTab(t)}>
              {t.charAt(0).toUpperCase()+t.slice(1)}
              <span className="tab-count">{t==='all'?sessions.length:sessions.filter(s=>s.status===t).length}</span>
            </button>
          ))}
        </div>

        {loading ? <div className="spinner" /> : filtered.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">📭</div>
            <h3>No sessions found</h3>
            <p>You don't have any {tab !== 'all' ? tab : ''} sessions yet.</p>
            <Link to="/student/counsellors" className="btn btn-primary mt-4">Browse Counsellors</Link>
          </div>
        ) : (
          <div className="sessions-list">
            {filtered.map(s => (
              <div key={s.id} className="session-detail-card card">
                <div className="sdc-header">
                  <div className="sdc-avatar">{s.counsellor_name?.[0]}</div>
                  <div className="sdc-info">
                    <h3>{s.counsellor_name}</h3>
                    <p className="text-sm text-gray">{s.specialization}</p>
                    <div className="flex gap-2 mt-2 flex-wrap">
                      <span className={`badge ${STATUS_BADGE[s.status]}`}>{s.status.charAt(0).toUpperCase()+s.status.slice(1)}</span>
                      <span className="badge badge-gray">{(s.session_type||'').replace(/_/g,' ')}</span>
                    </div>
                  </div>
                  <div className="sdc-time">
                    <p className="font-600">{fmtDate(s.session_date)}</p>
                    <p className="text-gray text-sm">{fmtTime(s.session_time)} · {s.duration_minutes||60} min</p>
                  </div>
                </div>

                {s.student_concern && (
                  <div className="sdc-concern">
                    <strong>Your concern:</strong> {s.student_concern}
                  </div>
                )}

                {/* Meet Link - only visible if counsellor shared it */}
                {s.visible_meet_link ? (
                  <div className="meet-link-card">
                    <div className="meet-icon">🎥</div>
                    <div>
                      <p className="font-700">Google Meet Link Ready</p>
                      <p className="text-sm text-gray mt-1">Your counsellor has shared the meeting link</p>
                      <a href={s.visible_meet_link} target="_blank" rel="noreferrer" className="btn btn-success btn-sm mt-3">
                        Join Google Meet →
                      </a>
                    </div>
                  </div>
                ) : s.status === 'confirmed' ? (
                  <div className="meet-pending-box">
                    <span>⏳</span>
                    <p>Meeting link will appear here once shared by your counsellor</p>
                  </div>
                ) : null}

                {/* Feedback for completed sessions */}
                {s.status === 'completed' && !s.feedback_rating && (
                  <button className="btn btn-outline btn-sm mt-3" onClick={() => setFeedbackModal(s)}>
                    ⭐ Rate this session
                  </button>
                )}
                {s.feedback_rating && (
                  <div className="feedback-given">
                    <span>{'★'.repeat(s.feedback_rating)}</span> You rated this session {s.feedback_rating}/5
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Feedback Modal */}
      {feedbackModal && (
        <div className="modal-overlay" onClick={() => setFeedbackModal(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Rate Your Session</h2>
              <button className="modal-close" onClick={() => setFeedbackModal(null)}>✕</button>
            </div>
            <p className="text-gray text-sm mb-4">Session with {feedbackModal.counsellor_name}</p>
            <div className="form-group">
              <label className="form-label">Rating</label>
              <div className="star-picker">
                {[1,2,3,4,5].map(n => (
                  <button key={n} type="button"
                    className={`star-btn ${feedbackData.rating >= n ? 'active' : ''}`}
                    onClick={() => setFeedbackData(p => ({ ...p, rating: n }))}>★</button>
                ))}
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Comment (optional)</label>
              <textarea className="form-input" rows={4} placeholder="Share your experience..."
                value={feedbackData.comment} onChange={e => setFeedbackData(p => ({ ...p, comment: e.target.value }))} />
            </div>
            <div className="flex gap-3">
              <button className="btn btn-primary flex-1" onClick={handleFeedback} disabled={submitting}>
                {submitting ? 'Submitting...' : 'Submit Feedback'}
              </button>
              <button className="btn btn-outline-gray" onClick={() => setFeedbackModal(null)}>Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default StudentSessions;
