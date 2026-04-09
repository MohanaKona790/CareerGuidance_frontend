import React, { useState, useEffect } from 'react';
import { getAllSessions } from '../../services/api';
import './AdminPages.css';

const STATUS_BADGE = { pending:'badge-warning',confirmed:'badge-primary',completed:'badge-success',cancelled:'badge-danger',no_show:'badge-gray' };

const AdminSessions = () => {
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  useEffect(() => {
    getAllSessions().then(r => setSessions(r.data.data)).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const fmtDate = d => new Date(d).toLocaleDateString('en-IN', { day:'numeric', month:'short', year:'numeric' });
  const fmtTime = t => { const [h,m]=t.split(':'); const hr=parseInt(h); return `${hr>12?hr-12:hr}:${m} ${hr>=12?'PM':'AM'}`; };

  const filtered = sessions.filter(s => {
    const matchSearch = !search ||
      s.student_name.toLowerCase().includes(search.toLowerCase()) ||
      s.counsellor_name.toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === 'all' || s.status === statusFilter;
    return matchSearch && matchStatus;
  });

  return (
    <div className="page-content">
      <div className="container">
        <div className="page-header">
          <div>
            <h1>All Sessions</h1>
            <p className="text-gray text-sm mt-1">{sessions.length} total sessions on platform</p>
          </div>
          <div className="flex gap-3 flex-wrap">
            <input className="form-input search-box" placeholder="🔍 Search..." value={search} onChange={e => setSearch(e.target.value)} />
            <select className="form-input" style={{ width:'160px' }} value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
              <option value="all">All Status</option>
              <option value="pending">Pending</option>
              <option value="confirmed">Confirmed</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
              <option value="no_show">No Show</option>
            </select>
          </div>
        </div>

        {/* Summary Chips */}
        <div className="flex gap-3 mb-6 flex-wrap">
          {['pending','confirmed','completed','cancelled'].map(s => (
            <div key={s} className={`badge badge-lg ${STATUS_BADGE[s]} cursor-pointer`} onClick={() => setStatusFilter(s === statusFilter ? 'all' : s)}>
              {s.charAt(0).toUpperCase()+s.slice(1)}: {sessions.filter(x => x.status === s).length}
            </div>
          ))}
        </div>

        {loading ? <div className="spinner" /> : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>#</th>
                  <th>Student</th>
                  <th>Counsellor</th>
                  <th>Date & Time</th>
                  <th>Type</th>
                  <th>Status</th>
                  <th>Meet Link</th>
                  <th>Booked On</th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr><td colSpan="8" style={{ textAlign:'center', padding:'40px', color:'var(--gray-500)' }}>No sessions found</td></tr>
                ) : filtered.map((s, i) => (
                  <tr key={s.id}>
                    <td className="text-gray text-sm">{i+1}</td>
                    <td>
                      <div className="flex items-center gap-2">
                        <div className="table-avatar" style={{ width:'28px', height:'28px', fontSize:'11px' }}>{s.student_name?.[0]}</div>
                        <div>
                          <p className="font-600 text-sm">{s.student_name}</p>
                          <p className="text-xs text-gray">{s.student_email}</p>
                        </div>
                      </div>
                    </td>
                    <td>
                      <div className="flex items-center gap-2">
                        <div className="table-avatar" style={{ width:'28px', height:'28px', fontSize:'11px', background:'var(--accent-light)', color:'var(--accent)' }}>{s.counsellor_name?.[0]}</div>
                        <span className="text-sm">{s.counsellor_name}</span>
                      </div>
                    </td>
                    <td>
                      <p className="text-sm font-600">{fmtDate(s.session_date)}</p>
                      <p className="text-xs text-gray">{fmtTime(s.session_time)}</p>
                    </td>
                    <td><span className="badge badge-gray text-xs">{(s.session_type||'').replace(/_/g,' ')}</span></td>
                    <td><span className={`badge ${STATUS_BADGE[s.status]}`}>{s.status}</span></td>
                    <td>
                      {s.meet_link ? (
                        <a href={s.meet_link} target="_blank" rel="noreferrer" className="text-primary text-sm font-600">
                          View Link ↗
                        </a>
                      ) : <span className="text-gray text-sm">—</span>}
                    </td>
                    <td className="text-xs text-gray">{fmtDate(s.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminSessions;
