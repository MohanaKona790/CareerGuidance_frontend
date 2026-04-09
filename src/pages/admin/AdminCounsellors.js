import React, { useState, useEffect } from 'react';
import { getAdminCounsellors, addCounsellor, toggleUserStatus, deleteUser } from '../../services/api';
import { toast } from 'react-toastify';
import './AdminPages.css';

const AdminCounsellors = () => {
  const [counsellors, setCounsellors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [search, setSearch] = useState('');
  const [form, setForm] = useState({
    name: '', email: '', password: '', phone: '',
    specialization: '', qualification: '', experience_years: '',
    bio: '', languages: 'English', areas_of_expertise: ''
  });
  const [errors, setErrors] = useState({});

  const load = () => {
    getAdminCounsellors().then(r => setCounsellors(r.data.data)).catch(() => {}).finally(() => setLoading(false));
  };
  useEffect(() => { load(); }, []);

  const handleChange = e => {
    const { name, value } = e.target;
    setForm(p => ({ ...p, [name]: value }));
    if (errors[name]) setErrors(p => ({ ...p, [name]: '' }));
  };

  const validate = () => {
    const errs = {};
    if (!form.name.trim()) errs.name = 'Name is required';
    if (!form.email.trim()) errs.email = 'Email is required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) errs.email = 'Invalid email';
    if (!form.password) errs.password = 'Password is required';
    else if (form.password.length < 6) errs.password = 'Min 6 characters';
    if (!form.specialization) errs.specialization = 'Specialization is required';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleAdd = async e => {
    e.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    try {
      await addCounsellor(form);
      toast.success('Counsellor added successfully!');
      setShowModal(false);
      setForm({ name:'', email:'', password:'', phone:'', specialization:'', qualification:'', experience_years:'', bio:'', languages:'English', areas_of_expertise:'' });
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add counsellor.');
    } finally { setSubmitting(false); }
  };

  const handleToggle = async (id) => {
    try {
      await toggleUserStatus(id);
      toast.success('Status updated.');
      load();
    } catch { toast.error('Failed.'); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this counsellor permanently?')) return;
    try {
      await deleteUser(id);
      toast.success('Counsellor deleted.');
      load();
    } catch { toast.error('Failed to delete.'); }
  };

  const fmtDate = d => new Date(d).toLocaleDateString('en-IN', { day:'numeric', month:'short', year:'numeric' });

  const filtered = counsellors.filter(c =>
    !search ||
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    (c.specialization || '').toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="page-content">
      <div className="container">
        <div className="page-header">
          <div>
            <h1>Counsellors</h1>
            <p className="text-gray text-sm mt-1">{counsellors.length} counsellors on platform</p>
          </div>
          <div className="flex gap-3 items-center flex-wrap">
            <input className="form-input search-box" placeholder="🔍 Search counsellors..." value={search} onChange={e => setSearch(e.target.value)} />
            <button className="btn btn-primary" onClick={() => setShowModal(true)}>+ Add Counsellor</button>
          </div>
        </div>

        {loading ? <div className="spinner" /> : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Counsellor</th>
                  <th>Specialization</th>
                  <th>Qualification</th>
                  <th>Experience</th>
                  <th>Rating</th>
                  <th>Sessions</th>
                  <th>Status</th>
                  <th>Joined</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(c => (
                  <tr key={c.id}>
                    <td>
                      <div className="flex items-center gap-3">
                        <div className="table-avatar">{c.name?.[0]}</div>
                        <div>
                          <p className="font-600">{c.name}</p>
                          <p className="text-xs text-gray">{c.email}</p>
                        </div>
                      </div>
                    </td>
                    <td><span className="text-sm">{c.specialization || '—'}</span></td>
                    <td><span className="text-sm">{c.qualification || '—'}</span></td>
                    <td><span className="text-sm">{c.experience_years ? `${c.experience_years} yrs` : '—'}</span></td>
                    <td>
                      <span className="text-sm font-600">
                        {c.rating ? <>⭐ {parseFloat(c.rating).toFixed(1)}</> : '—'}
                      </span>
                    </td>
                    <td><span className="badge badge-accent">{c.total_sessions || 0}</span></td>
                    <td>
                      <span className={`badge ${c.is_active ? 'badge-success' : 'badge-danger'}`}>
                        {c.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="text-sm text-gray">{fmtDate(c.created_at)}</td>
                    <td>
                      <div className="flex gap-2">
                        <button className={`btn btn-sm ${c.is_active ? 'btn-warning' : 'btn-success'}`} onClick={() => handleToggle(c.id)}>
                          {c.is_active ? 'Deactivate' : 'Activate'}
                        </button>
                        <button className="btn btn-danger btn-sm" onClick={() => handleDelete(c.id)}>Delete</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add Counsellor Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal modal-lg" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Add New Counsellor</h2>
              <button className="modal-close" onClick={() => setShowModal(false)}>✕</button>
            </div>
            <p className="text-gray text-sm mb-4">Only admins can add counsellors. Students register themselves.</p>
            <form onSubmit={handleAdd}>
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Full Name <span className="required">*</span></label>
                  <input className={`form-input ${errors.name ? 'error' : ''}`} name="name" placeholder="Dr. Firstname Lastname" value={form.name} onChange={handleChange} />
                  {errors.name && <p className="form-error">{errors.name}</p>}
                </div>
                <div className="form-group">
                  <label className="form-label">Email Address <span className="required">*</span></label>
                  <input className={`form-input ${errors.email ? 'error' : ''}`} type="email" name="email" placeholder="counsellor@platform.com" value={form.email} onChange={handleChange} />
                  {errors.email && <p className="form-error">{errors.email}</p>}
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Password <span className="required">*</span></label>
                  <input className={`form-input ${errors.password ? 'error' : ''}`} type="password" name="password" placeholder="Min 6 characters" value={form.password} onChange={handleChange} />
                  {errors.password && <p className="form-error">{errors.password}</p>}
                </div>
                <div className="form-group">
                  <label className="form-label">Phone Number</label>
                  <input className="form-input" name="phone" placeholder="10-digit number" value={form.phone} onChange={handleChange} />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Specialization <span className="required">*</span></label>
                <input className={`form-input ${errors.specialization ? 'error' : ''}`} name="specialization" placeholder="e.g. Career Guidance & Stream Selection" value={form.specialization} onChange={handleChange} />
                {errors.specialization && <p className="form-error">{errors.specialization}</p>}
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Qualification</label>
                  <input className="form-input" name="qualification" placeholder="e.g. M.Sc Psychology, PhD" value={form.qualification} onChange={handleChange} />
                </div>
                <div className="form-group">
                  <label className="form-label">Experience (Years)</label>
                  <input className="form-input" type="number" name="experience_years" placeholder="e.g. 5" value={form.experience_years} onChange={handleChange} />
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Languages</label>
                  <input className="form-input" name="languages" placeholder="English, Hindi, Telugu" value={form.languages} onChange={handleChange} />
                </div>
                <div className="form-group">
                  <label className="form-label">Areas of Expertise</label>
                  <input className="form-input" name="areas_of_expertise" placeholder="Career Planning, JEE, NEET (comma separated)" value={form.areas_of_expertise} onChange={handleChange} />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Bio / About</label>
                <textarea className="form-input" name="bio" rows={3} placeholder="Brief description of the counsellor's background and expertise..." value={form.bio} onChange={handleChange} />
              </div>
              <div className="alert alert-info">
                <span>ℹ️</span> The counsellor will receive login credentials. They can update their profile after logging in.
              </div>
              <div className="flex gap-3">
                <button type="submit" className="btn btn-primary flex-1" disabled={submitting}>
                  {submitting ? 'Adding...' : '+ Add Counsellor'}
                </button>
                <button type="button" className="btn btn-outline-gray" onClick={() => setShowModal(false)}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminCounsellors;
