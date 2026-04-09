import React, { useState, useEffect } from 'react';
import { getCounsellors, getCounsellorById, bookSession } from '../../services/api';
import { toast } from 'react-toastify';
import './BrowseCounsellors.css';

const SESSION_TYPES = ['career_guidance','academic','personal','mental_health','stream_selection','college_admission','scholarship'];
const DAYS = ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
const TIME_SLOTS = ['09:00','10:00','11:00','12:00','14:00','15:00','16:00','17:00'];

const BrowseCounsellors = () => {
  const [counsellors, setCounsellors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [detail, setDetail] = useState(null);
  const [bookModal, setBookModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [search, setSearch] = useState('');
  const [bookForm, setBookForm] = useState({
    session_date: '', session_time: '', session_type: 'career_guidance', student_concern: ''
  });

  useEffect(() => {
    getCounsellors().then(r => setCounsellors(r.data.data)).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const openDetail = async (c) => {
    setSelected(c);
    try { const r = await getCounsellorById(c.id); setDetail(r.data.data); } catch {}
  };

  const handleBook = async (e) => {
    e.preventDefault();
    if (!bookForm.session_date || !bookForm.session_time) { toast.error('Please select date and time.'); return; }
    setSubmitting(true);
    try {
      await bookSession({ counsellor_id: selected.id, ...bookForm });
      toast.success('Session booked! Waiting for confirmation.');
      setBookModal(false);
      setBookForm({ session_date:'', session_time:'', session_type:'career_guidance', student_concern:'' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to book. Try again.');
    } finally { setSubmitting(false); }
  };

  const filtered = counsellors.filter(c =>
    !search || c.name.toLowerCase().includes(search.toLowerCase()) ||
    (c.specialization||'').toLowerCase().includes(search.toLowerCase()) ||
    (c.areas_of_expertise||'').toLowerCase().includes(search.toLowerCase())
  );

  // Min date = tomorrow
  const minDate = new Date(); minDate.setDate(minDate.getDate()+1);
  const minDateStr = minDate.toISOString().split('T')[0];

  return (
    <div className="page-content">
      <div className="container">
        <div className="bc-header">
          <div>
            <h1>Find Your Counsellor</h1>
            <p className="text-gray text-sm mt-1">Choose an expert who matches your needs</p>
          </div>
          <input className="form-input search-input" placeholder="🔍 Search by name or specialization..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>

        <div className="bc-layout">
          {/* List */}
          <div className="bc-list">
            {loading ? <div className="spinner" /> : filtered.map(c => (
              <div key={c.id} className={`counsellor-card card card-hover cursor-pointer ${selected?.id === c.id ? 'selected' : ''}`} onClick={() => openDetail(c)}>
                <div className="cc-top">
                  <div className="cc-avatar">{c.name?.[0]}</div>
                  <div className="cc-info">
                    <h3>{c.name}</h3>
                    <p className="cc-spec">{c.specialization}</p>
                    <p className="cc-qual text-sm text-gray">{c.qualification}</p>
                    <div className="cc-meta">
                      <span>⭐ {parseFloat(c.rating||0).toFixed(1)}</span>
                      <span>·</span>
                      <span>{c.experience_years}y exp</span>
                      <span>·</span>
                      <span>{c.total_sessions} sessions</span>
                    </div>
                  </div>
                  <span className={`badge ${c.availability_status==='available'?'badge-success':c.availability_status==='busy'?'badge-warning':'badge-gray'}`}>
                    {c.availability_status}
                  </span>
                </div>
                <div className="cc-tags">
                  {(c.areas_of_expertise||'').split(',').slice(0,4).map(t => (
                    <span key={t} className="badge badge-gray">{t.trim()}</span>
                  ))}
                </div>
                <button className="btn btn-primary btn-sm cc-book-btn" onClick={e => { e.stopPropagation(); setSelected(c); setBookModal(true); }}>
                  Book Session
                </button>
              </div>
            ))}
          </div>

          {/* Detail Panel */}
          <div className="bc-detail">
            {!detail ? (
              <div className="card" style={{padding:'60px 24px',textAlign:'center'}}>
                <p style={{fontSize:'48px'}}>👈</p>
                <h3 className="mt-4">Select a counsellor</h3>
                <p className="text-gray text-sm mt-2">Click on a counsellor to see their full profile</p>
              </div>
            ) : (
              <div className="card counsellor-detail-card">
                <div className="cdc-header">
                  <div className="cdc-avatar">{detail.name?.[0]}</div>
                  <div>
                    <h2>{detail.name}</h2>
                    <p className="text-primary font-600">{detail.specialization}</p>
                    <p className="text-sm text-gray mt-1">{detail.qualification}</p>
                  </div>
                </div>

                <div className="cdc-stats">
                  <div><strong>⭐ {parseFloat(detail.rating||0).toFixed(1)}</strong><span>Rating</span></div>
                  <div><strong>{detail.experience_years}+</strong><span>Years Exp.</span></div>
                  <div><strong>{detail.total_sessions}</strong><span>Sessions</span></div>
                </div>

                {detail.bio && <p className="cdc-bio">{detail.bio}</p>}

                <div className="cdc-section">
                  <h4>Languages</h4>
                  <p>{detail.languages}</p>
                </div>
                <div className="cdc-section">
                  <h4>Areas of Expertise</h4>
                  <div className="flex flex-wrap gap-2">
                    {(detail.areas_of_expertise||'').split(',').map(a => (
                      <span key={a} className="badge badge-primary">{a.trim()}</span>
                    ))}
                  </div>
                </div>

                {detail.availability?.length > 0 && (
                  <div className="cdc-section">
                    <h4>Available Days</h4>
                    <div className="avail-slots">
                      {detail.availability.map(slot => (
                        <div key={slot.id} className="avail-slot">
                          <span className="avail-day">{slot.day_of_week}</span>
                          <span>{slot.start_time.slice(0,5)} – {slot.end_time.slice(0,5)}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <button className="btn btn-primary btn-full mt-4" onClick={() => setBookModal(true)}>
                  Book a Session →
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Booking Modal */}
      {bookModal && selected && (
        <div className="modal-overlay" onClick={() => setBookModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Book Session with {selected.name}</h2>
              <button className="modal-close" onClick={() => setBookModal(false)}>✕</button>
            </div>
            <form onSubmit={handleBook}>
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Session Date <span className="required">*</span></label>
                  <input className="form-input" type="date" min={minDateStr}
                    value={bookForm.session_date} onChange={e => setBookForm(p=>({...p,session_date:e.target.value}))} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Session Time <span className="required">*</span></label>
                  <select className="form-input" value={bookForm.session_time} onChange={e => setBookForm(p=>({...p,session_time:e.target.value}))} required>
                    <option value="">Select time</option>
                    {TIME_SLOTS.map(t => <option key={t} value={t+':00'}>{t}</option>)}
                  </select>
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Session Type <span className="required">*</span></label>
                <select className="form-input" value={bookForm.session_type} onChange={e => setBookForm(p=>({...p,session_type:e.target.value}))}>
                  {SESSION_TYPES.map(t => <option key={t} value={t}>{t.replace(/_/g,' ').replace(/\b\w/g,c=>c.toUpperCase())}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Your Concern / Question</label>
                <textarea className="form-input" rows={4}
                  placeholder="Briefly describe what you need guidance on..."
                  value={bookForm.student_concern} onChange={e => setBookForm(p=>({...p,student_concern:e.target.value}))} />
              </div>
              <div className="alert alert-info">
                <span>ℹ️</span> Your session will be confirmed by the counsellor. You'll receive a Google Meet link once confirmed.
              </div>
              <div className="flex gap-3">
                <button type="submit" className="btn btn-primary flex-1" disabled={submitting}>
                  {submitting ? 'Booking...' : 'Confirm Booking'}
                </button>
                <button type="button" className="btn btn-outline-gray" onClick={() => setBookModal(false)}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default BrowseCounsellors;
