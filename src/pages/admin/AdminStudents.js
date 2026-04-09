import React, { useState, useEffect } from 'react';
import { getAdminStudents, toggleUserStatus, deleteUser, getStudentDetail } from '../../services/api';
import { toast } from 'react-toastify';
import './AdminPages.css';

const STATUS_BADGE = { pending:'badge-warning',confirmed:'badge-primary',completed:'badge-success',cancelled:'badge-danger',no_show:'badge-gray' };

const AdminStudents = () => {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState(null);
  const [detail, setDetail] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);

  const load = () => {
    getAdminStudents().then(r => setStudents(r.data.data)).catch(() => {}).finally(() => setLoading(false));
  };
  useEffect(() => { load(); }, []);

  const openDetail = async (s) => {
    setSelected(s);
    setDetailLoading(true);
    try {
      const r = await getStudentDetail(s.id);
      setDetail(r.data.data);
    } catch {} finally { setDetailLoading(false); }
  };

  const handleToggle = async (id, e) => {
    e.stopPropagation();
    try {
      await toggleUserStatus(id);
      toast.success('User status updated.');
      load();
    } catch { toast.error('Failed to update status.'); }
  };

  const handleDelete = async (id, e) => {
    e.stopPropagation();
    if (!window.confirm('Permanently delete this student and all their data?')) return;
    try {
      await deleteUser(id);
      toast.success('Student deleted.');
      setSelected(null); setDetail(null);
      load();
    } catch { toast.error('Failed to delete.'); }
  };

  const fmtDate = d => new Date(d).toLocaleDateString('en-IN', { day:'numeric', month:'short', year:'numeric' });

  const filtered = students.filter(s =>
    !search ||
    s.name.toLowerCase().includes(search.toLowerCase()) ||
    s.email.toLowerCase().includes(search.toLowerCase()) ||
    (s.city || '').toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="page-content">
      <div className="container">
        <div className="page-header">
          <div>
            <h1>Students</h1>
            <p className="text-gray text-sm mt-1">{students.length} registered students</p>
          </div>
          <input className="form-input search-box" placeholder="🔍 Search students..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>

        <div className="admin-layout">
          {/* List */}
          <div className="admin-list-panel">
            {loading ? <div className="spinner" /> : filtered.length === 0 ? (
              <div className="empty-state"><div className="empty-icon">🎓</div><h3>No students found</h3></div>
            ) : filtered.map(s => (
              <div key={s.id} className={`admin-list-card card cursor-pointer ${selected?.id === s.id ? 'selected' : ''}`} onClick={() => openDetail(s)}>
                <div className="alc-left">
                  <div className="alc-avatar">{s.name?.[0]}</div>
                  <div className="alc-info">
                    <h4>{s.name}</h4>
                    <p className="text-sm text-gray">{s.email}</p>
                    <div className="alc-meta">
                      {s.current_class && <span className="badge badge-gray">{s.current_class}</span>}
                      {s.city && <span className="text-xs text-gray">📍 {s.city}</span>}
                    </div>
                  </div>
                </div>
                <div className="alc-right">
                  <span className={`badge ${s.is_active ? 'badge-success' : 'badge-danger'}`}>{s.is_active ? 'Active' : 'Inactive'}</span>
                  <span className="text-xs text-gray mt-2">{s.session_count} sessions</span>
                </div>
              </div>
            ))}
          </div>

          {/* Detail */}
          <div className="admin-detail-panel">
            {!selected ? (
              <div className="card" style={{ padding:'60px 24px', textAlign:'center' }}>
                <p style={{ fontSize:'48px' }}>👈</p>
                <h3 className="mt-4">Select a student</h3>
                <p className="text-gray text-sm mt-2">Click a student to view full profile and sessions</p>
              </div>
            ) : detailLoading ? <div className="spinner" /> : detail ? (
              <div className="card detail-card">
                {/* Header */}
                <div className="detail-header">
                  <div className="detail-big-avatar">{detail.student.name?.[0]}</div>
                  <div>
                    <h2>{detail.student.name}</h2>
                    <p className="text-gray text-sm">{detail.student.email}</p>
                    <p className="text-gray text-sm">{detail.student.phone}</p>
                    <div className="flex gap-2 mt-2 flex-wrap">
                      <span className={`badge ${detail.student.is_active ? 'badge-success' : 'badge-danger'}`}>{detail.student.is_active ? 'Active' : 'Inactive'}</span>
                      <span className="badge badge-gray">Joined {fmtDate(detail.student.created_at)}</span>
                    </div>
                  </div>
                  <div className="detail-actions">
                    <button className={`btn btn-sm ${detail.student.is_active ? 'btn-warning' : 'btn-success'}`} onClick={e => handleToggle(detail.student.id, e)}>
                      {detail.student.is_active ? 'Deactivate' : 'Activate'}
                    </button>
                    <button className="btn btn-danger btn-sm" onClick={e => handleDelete(detail.student.id, e)}>Delete</button>
                  </div>
                </div>

                {/* Academic Profile */}
                <div className="detail-section-block">
                  <h4>Academic Profile</h4>
                  <div className="info-grid">
                    {[
                      ['Class', detail.student.current_class],
                      ['Stream', detail.student.stream],
                      ['School/College', detail.student.school_college],
                      ['City', detail.student.city],
                      ['State', detail.student.state],
                      ['Percentage', detail.student.academic_percentage ? `${detail.student.academic_percentage}%` : null],
                      ['Gender', detail.student.gender],
                      ['Date of Birth', detail.student.date_of_birth ? fmtDate(detail.student.date_of_birth) : null],
                      ['Parent Name', detail.student.parent_name],
                      ['Parent Phone', detail.student.parent_phone],
                    ].filter(([, v]) => v).map(([k, v]) => (
                      <div key={k} className="info-cell">
                        <span>{k}</span><strong>{v}</strong>
                      </div>
                    ))}
                  </div>
                </div>

                {detail.student.interests && (
                  <div className="detail-section-block">
                    <h4>Interests</h4>
                    <div className="flex flex-wrap gap-2">
                      {detail.student.interests.split(',').map(i => <span key={i} className="badge badge-primary">{i.trim()}</span>)}
                    </div>
                  </div>
                )}

                {detail.student.career_goals && (
                  <div className="detail-section-block">
                    <h4>Career Goals</h4>
                    <p className="text-sm">{detail.student.career_goals}</p>
                  </div>
                )}

                {/* Sessions */}
                <div className="detail-section-block">
                  <h4>Sessions ({detail.sessions.length})</h4>
                  {detail.sessions.length === 0 ? (
                    <p className="text-gray text-sm">No sessions yet</p>
                  ) : detail.sessions.map(s => (
                    <div key={s.id} className="mini-session-row">
                      <div>
                        <p className="font-600 text-sm">{s.counsellor_name}</p>
                        <p className="text-xs text-gray">{s.specialization}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm">{fmtDate(s.session_date)}</p>
                        <span className={`badge ${STATUS_BADGE[s.status]}`}>{s.status}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminStudents;
