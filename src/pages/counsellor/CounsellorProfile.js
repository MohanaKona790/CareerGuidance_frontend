import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { updateProfile, changePassword } from '../../services/api';
import { toast } from 'react-toastify';
import '../student/Profile.css';

const CounsellorProfile = () => {
  const { user, refreshUser } = useAuth();
  const p = user?.profile || {};
  const [activeTab, setActiveTab] = useState('profile');
  const [saving, setSaving] = useState(false);
  const [savingPw, setSavingPw] = useState(false);
  const [form, setForm] = useState({
    name: user?.name || '', phone: user?.phone || '',
    specialization: p.specialization || '', qualification: p.qualification || '',
    experience_years: p.experience_years || '', bio: p.bio || '',
    languages: p.languages || 'English', areas_of_expertise: p.areas_of_expertise || '',
    availability_status: p.availability_status || 'available', linkedin_url: p.linkedin_url || ''
  });
  const [pwForm, setPwForm] = useState({ current_password: '', new_password: '', confirm_new: '' });

  const handleChange = e => setForm(p => ({ ...p, [e.target.name]: e.target.value }));

  const handleSave = async e => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateProfile(form);
      await refreshUser();
      toast.success('Profile updated!');
    } catch (err) { toast.error(err.response?.data?.message || 'Update failed.'); }
    finally { setSaving(false); }
  };

  const handlePasswordChange = async e => {
    e.preventDefault();
    if (pwForm.new_password !== pwForm.confirm_new) { toast.error('Passwords do not match.'); return; }
    setSavingPw(true);
    try {
      await changePassword({ current_password: pwForm.current_password, new_password: pwForm.new_password });
      toast.success('Password changed!');
      setPwForm({ current_password:'', new_password:'', confirm_new:'' });
    } catch (err) { toast.error(err.response?.data?.message || 'Failed.'); }
    finally { setSavingPw(false); }
  };

  return (
    <div className="page-content">
      <div className="container" style={{ maxWidth:'800px' }}>
        <h1 className="mb-6">My Counsellor Profile</h1>
        <div className="profile-tabs">
          <button className={`profile-tab ${activeTab==='profile'?'active':''}`} onClick={() => setActiveTab('profile')}>Profile Info</button>
          <button className={`profile-tab ${activeTab==='security'?'active':''}`} onClick={() => setActiveTab('security')}>Security</button>
        </div>

        {activeTab === 'profile' && (
          <form onSubmit={handleSave} className="card">
            <h3 className="mb-4">Basic Information</h3>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Full Name</label>
                <input className="form-input" name="name" value={form.name} onChange={handleChange} />
              </div>
              <div className="form-group">
                <label className="form-label">Phone</label>
                <input className="form-input" name="phone" value={form.phone} onChange={handleChange} />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Specialization</label>
              <input className="form-input" name="specialization" value={form.specialization} onChange={handleChange} />
            </div>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Qualification</label>
                <input className="form-input" name="qualification" value={form.qualification} onChange={handleChange} />
              </div>
              <div className="form-group">
                <label className="form-label">Experience (Years)</label>
                <input className="form-input" type="number" name="experience_years" value={form.experience_years} onChange={handleChange} />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Languages</label>
              <input className="form-input" name="languages" value={form.languages} onChange={handleChange} placeholder="English, Hindi..." />
            </div>
            <div className="form-group">
              <label className="form-label">Areas of Expertise (comma separated)</label>
              <input className="form-input" name="areas_of_expertise" value={form.areas_of_expertise} onChange={handleChange} placeholder="Career Planning, JEE, NEET..." />
            </div>
            <div className="form-group">
              <label className="form-label">Availability Status</label>
              <select className="form-input" name="availability_status" value={form.availability_status} onChange={handleChange}>
                <option value="available">Available</option>
                <option value="busy">Busy</option>
                <option value="offline">Offline</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">LinkedIn Profile URL</label>
              <input className="form-input" name="linkedin_url" value={form.linkedin_url} onChange={handleChange} placeholder="https://linkedin.com/in/..." />
            </div>
            <div className="form-group">
              <label className="form-label">Bio / About</label>
              <textarea className="form-input" name="bio" rows={4} value={form.bio} onChange={handleChange} placeholder="Describe your background and expertise..." />
            </div>
            <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Saving...' : '💾 Save Profile'}</button>
          </form>
        )}

        {activeTab === 'security' && (
          <form onSubmit={handlePasswordChange} className="card">
            <h3 className="mb-4">Change Password</h3>
            <div className="form-group">
              <label className="form-label">Current Password</label>
              <input className="form-input" type="password" value={pwForm.current_password} onChange={e => setPwForm(p=>({...p,current_password:e.target.value}))} required />
            </div>
            <div className="form-group">
              <label className="form-label">New Password</label>
              <input className="form-input" type="password" value={pwForm.new_password} onChange={e => setPwForm(p=>({...p,new_password:e.target.value}))} required />
            </div>
            <div className="form-group">
              <label className="form-label">Confirm New Password</label>
              <input className="form-input" type="password" value={pwForm.confirm_new} onChange={e => setPwForm(p=>({...p,confirm_new:e.target.value}))} required />
            </div>
            <button type="submit" className="btn btn-primary" disabled={savingPw}>{savingPw ? 'Changing...' : 'Change Password'}</button>
          </form>
        )}
      </div>
    </div>
  );
};

export default CounsellorProfile;
