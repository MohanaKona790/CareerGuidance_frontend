import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getCounsellorSessions, updateSessionStatus, sendMeetLink, saveNotes, getNotes } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { toast } from 'react-toastify';
import './CounsellorDashboard.css';

const STATUS_BADGE = { pending:'badge-warning',confirmed:'badge-primary',completed:'badge-success',cancelled:'badge-danger',no_show:'badge-gray' };

const CounsellorDashboard = () => {
  const { user } = useAuth();
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [meetLink, setMeetLink] = useState('');
  const [notes, setNotes] = useState({ notes:'', action_items:'', next_steps:'' });
  const [loadingNotes, setLoadingNotes] = useState(false);
  const [tab, setTab] = useState('upcoming');

  const load = () => {
    getCounsellorSessions().then(r => setSessions(r.data.data)).catch(() => {}).finally(() => setLoading(false));
  };
  useEffect(() => { load(); const iv = setInterval(load, 30000); return () => clearInterval(iv); }, []);

  const openSession = async (s) => {
    setSelected(s);
    setMeetLink(s.meet_link || '');
    setLoadingNotes(true);
    try {
      const r = await getNotes(s.id);
      if (r.data.data) setNotes(r.data.data);
      else setNotes({ notes:'', action_items:'', next_steps:'' });
    } catch {} finally { setLoadingNotes(false); }
  };

  const handleStatusUpdate = async (status) => {
    try {
      await updateSessionStatus(selected.id, status);
      toast.success(`Session marked as ${status}`);
      load();
      setSelected(prev => ({ ...prev, status }));
    } catch (err) { toast.error(err.response?.data?.message || 'Failed.'); }
  };

  const handleSendMeetLink = async () => {
    if (!meetLink.trim()) { toast.error('Enter a valid Google Meet link.'); return; }
    try {
      await sendMeetLink(selected.id, meetLink);
      toast.success('Meet link sent to student! ✅');
      load();
      setSelected(prev => ({ ...prev, meet_link: meetLink, meet_link_visible_to_student: 1 }));
    } catch (err) { toast.error(err.response?.data?.message || 'Failed.'); }
  };

  const handleSaveNotes = async () => {
    try {
      await saveNotes(selected.id, notes);
      toast.success('Notes saved.');
    } catch { toast.error('Failed to save notes.'); }
  };

  const today = new Date().toISOString().split('T')[0];
  const upcoming = sessions.filter(s => ['pending','confirmed'].includes(s.status) && s.session_date >= today);
  const todaySessions = sessions.filter(s => s.session_date === today);
  const past = sessions.filter(s => s.status === 'completed' || s.session_date < today);

  const tabData = tab === 'upcoming' ? upcoming : tab === 'today' ? todaySessions : past;

  const fmtDate = d => new Date(d).toLocaleDateString('en-IN', { weekday:'short', day:'numeric', month:'short' });
  const fmtTime = t => { const [h,m]=t.split(':'); const hr=parseInt(h); return `${hr>12?hr-12:hr}:${m} ${hr>=12?'PM':'AM'}`; };

  return (
    <div className="page-content">
      <div className="container">
        <div className="counsellor-header">
          <div>
            <h1>Welcome, {user?.name?.split(' ')[0]}</h1>
            <p className="text-gray text-sm">{user?.profile?.specialization}</p>
          </div>
          <div className="header-stats">
            <div className="hs-item"><strong>{upcoming.length}</strong><span>Upcoming</span></div>
            <div className="hs-item"><strong>{todaySessions.length}</strong><span>Today</span></div>
            <div className="hs-item"><strong>{sessions.filter(s=>s.status==='completed').length}</strong><span>Completed</span></div>
          </div>
        </div>

        <div className="counsellor-layout">
          {/* Sessions List */}
          <div className="sessions-panel">
            <div className="session-tabs">
              {[['upcoming','Upcoming'],['today','Today'],['past','Past']].map(([k,l]) => (
                <button key={k} className={`tab-btn ${tab===k?'active':''}`} onClick={() => setTab(k)}>
                  {l} <span className="tab-count">{k==='upcoming'?upcoming.length:k==='today'?todaySessions.length:past.length}</span>
                </button>
              ))}
            </div>

            {loading ? <div className="spinner" /> : tabData.length === 0 ? (
              <div className="empty-state"><div className="empty-icon">📭</div><h3>No sessions</h3></div>
            ) : tabData.map(s => (
              <div key={s.id} className={`cs-card card cursor-pointer ${selected?.id===s.id?'selected':''}`} onClick={() => openSession(s)}>
                <div className="cs-card-top">
                  <div className="cs-student-avatar">{s.student_name?.[0]}</div>
                  <div className="cs-student-info">
                    <h4>{s.student_name}</h4>
                    <p className="text-sm text-gray">{s.current_class}{s.stream ? ` · ${s.stream}` : ''}</p>
                    <p className="text-xs text-gray">{s.school_college}</p>
                  </div>
                  <div className="cs-card-right">
                    <span className={`badge ${STATUS_BADGE[s.status]}`}>{s.status}</span>
                    <p className="text-sm font-600 mt-2">{fmtDate(s.session_date)}</p>
                    <p className="text-xs text-gray">{fmtTime(s.session_time)}</p>
                  </div>
                </div>
                <div className="cs-type">
                  <span className="badge badge-accent">{(s.session_type||'').replace(/_/g,' ')}</span>
                  {s.meet_link && <span className="badge badge-success">🔗 Meet set</span>}
                </div>
              </div>
            ))}
          </div>

          {/* Session Detail Panel */}
          <div className="session-detail-panel">
            {!selected ? (
              <div className="card" style={{padding:'60px 24px',textAlign:'center'}}>
                <p style={{fontSize:'48px'}}>👈</p>
                <h3 className="mt-4">Select a session</h3>
                <p className="text-gray text-sm mt-2">View student details and manage sessions</p>
              </div>
            ) : (
              <div className="card detail-card">
                {/* Student Info */}
                <div className="detail-student-header">
                  <div className="detail-student-avatar">{selected.student_name?.[0]}</div>
                  <div>
                    <h2>{selected.student_name}</h2>
                    <p className="text-sm text-gray">{selected.student_email}</p>
                    <p className="text-sm text-gray">{selected.student_phone}</p>
                  </div>
                  <span className={`badge badge-lg ${STATUS_BADGE[selected.status]}`}>{selected.status}</span>
                </div>

                <div className="detail-section">
                  <h4>Academic Details</h4>
                  <div className="detail-grid">
                    {[
                      ['Class', selected.current_class],
                      ['Stream', selected.stream],
                      ['School', selected.school_college],
                      ['City', selected.city],
                      ['State', selected.state],
                      ['Percentage', selected.academic_percentage ? `${selected.academic_percentage}%` : null],
                      ['Gender', selected.gender],
                      ['Parent', selected.parent_name],
                      ['Parent Phone', selected.parent_phone],
                    ].filter(([,v]) => v).map(([k,v]) => (
                      <div key={k} className="detail-row"><span>{k}</span><strong>{v}</strong></div>
                    ))}
                  </div>
                </div>

                {selected.interests && (
                  <div className="detail-section">
                    <h4>Student Interests</h4>
                    <div className="flex flex-wrap gap-2">
                      {selected.interests.split(',').map(i => <span key={i} className="badge badge-primary">{i.trim()}</span>)}
                    </div>
                  </div>
                )}

                {selected.career_goals && (
                  <div className="detail-section">
                    <h4>Career Goals</h4>
                    <p className="text-sm">{selected.career_goals}</p>
                  </div>
                )}

                {selected.student_concern && (
                  <div className="detail-section">
                    <h4>Student's Concern for This Session</h4>
                    <div className="concern-box">{selected.student_concern}</div>
                  </div>
                )}

                {/* Session Actions */}
                <div className="detail-section">
                  <h4>Session Date & Time</h4>
                  <p className="font-600">{fmtDate(selected.session_date)} at {fmtTime(selected.session_time)}</p>
                </div>

                {/* Update Status */}
                {selected.status !== 'completed' && selected.status !== 'cancelled' && (
                  <div className="detail-section">
                    <h4>Update Status</h4>
                    <div className="status-actions">
                      {selected.status === 'pending' && (
                        <button className="btn btn-success btn-sm" onClick={() => handleStatusUpdate('confirmed')}>✓ Confirm</button>
                      )}
                      <button className="btn btn-primary btn-sm" onClick={() => handleStatusUpdate('completed')}>Mark Completed</button>
                      <button className="btn btn-outline-gray btn-sm" onClick={() => handleStatusUpdate('no_show')}>No Show</button>
                      <button className="btn btn-danger btn-sm" onClick={() => handleStatusUpdate('cancelled')}>Cancel</button>
                    </div>
                  </div>
                )}

                {/* Send Meet Link */}
                {['confirmed','pending'].includes(selected.status) && (
                  <div className="detail-section meet-link-section">
                    <h4>📹 Google Meet Link</h4>
                    <p className="text-sm text-gray mb-2">This link will be visible ONLY to this student and admin</p>
                    <div className="meet-link-input-row">
                      <input className="form-input" placeholder="https://meet.google.com/..." value={meetLink} onChange={e => setMeetLink(e.target.value)} />
                      <button className="btn btn-success btn-sm" onClick={handleSendMeetLink}>Send to Student</button>
                    </div>
                    {selected.meet_link_visible_to_student === 1 && (
                      <div className="meet-sent-badge">✅ Link sent to student</div>
                    )}
                  </div>
                )}

                {/* Notes */}
                <div className="detail-section">
                  <h4>📝 Session Notes (Private)</h4>
                  {loadingNotes ? <div className="spinner spinner-sm" /> : (
                    <>
                      <div className="form-group mt-2">
                        <label className="form-label">Notes</label>
                        <textarea className="form-input" rows={3} placeholder="Session notes..."
                          value={notes.notes} onChange={e => setNotes(p=>({...p,notes:e.target.value}))} />
                      </div>
                      <div className="form-group">
                        <label className="form-label">Action Items</label>
                        <textarea className="form-input" rows={2} placeholder="What should the student do?"
                          value={notes.action_items} onChange={e => setNotes(p=>({...p,action_items:e.target.value}))} />
                      </div>
                      <div className="form-group">
                        <label className="form-label">Next Steps</label>
                        <textarea className="form-input" rows={2} placeholder="Follow-up plan..."
                          value={notes.next_steps} onChange={e => setNotes(p=>({...p,next_steps:e.target.value}))} />
                      </div>
                      <button className="btn btn-outline btn-sm" onClick={handleSaveNotes}>💾 Save Notes</button>
                    </>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CounsellorDashboard;
