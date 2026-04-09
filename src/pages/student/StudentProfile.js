import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { updateProfile, changePassword } from '../../services/api';
import { toast } from 'react-toastify';
import './Profile.css';

const STREAMS = ['Science (PCM)','Science (PCB)','Science (PCMB)','Commerce','Arts/Humanities','Vocational'];
const CLASSES = ['Class 8','Class 9','Class 10','Class 11','Class 12','Diploma','Undergraduate','Postgraduate','Other'];
const INTERESTS_LIST = ['Engineering','Medicine','Architecture','Law','Commerce & Finance','Arts & Design','Teaching','Government Services','Research','Journalism','Sports','Entrepreneurship'];

const StudentProfile = () => {
  const { user, refreshUser } = useAuth();
  const p = user?.profile || {};

  const [form, setForm] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    date_of_birth: p.date_of_birth?.slice(0,10) || '',
    gender: p.gender || '',
    current_class: p.current_class || '',
    stream: p.stream || '',
    school_college: p.school_college || '',
    city: p.city || '',
    state: p.state || '',
    career_goals: p.career_goals || '',
    challenges: p.challenges || '',
    parent_name: p.parent_name || '',
    parent_phone: p.parent_phone || '',
    academic_percentage: p.academic_percentage || ''
  });
  const [selectedInterests, setSelectedInterests] = useState(
    p.interests ? p.interests.split(',').map(i => i.trim()).filter(Boolean) : []
  );
  const [pwForm, setPwForm] = useState({ current_password: '', new_password: '', confirm_new: '' });
  const [saving, setSaving] = useState(false);
  const [savingPw, setSavingPw] = useState(false);
  const [activeTab, setActiveTab] = useState('profile');

  const handleChange = e => setForm(p => ({ ...p, [e.target.name]: e.target.value }));

  const toggleInterest = i => setSelectedInterests(prev =>
    prev.includes(i) ? prev.filter(x => x !== i) : [...prev, i]
  );

  const handleSave = async e => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateProfile({ ...form, interests: selectedInterests.join(',') });
      await refreshUser();
      toast.success('Profile updated successfully!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed.');
    } finally { setSaving(false); }
  };

  const handlePasswordChange = async e => {
    e.preventDefault();
    if (pwForm.new_password !== pwForm.confirm_new) { toast.error('New passwords do not match.'); return; }
    if (pwForm.new_password.length < 6) { toast.error('Password must be at least 6 characters.'); return; }
    setSavingPw(true);
    try {
      await changePassword({ current_password: pwForm.current_password, new_password: pwForm.new_password });
      toast.success('Password changed!');
      setPwForm({ current_password:'', new_password:'', confirm_new:'' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to change password.');
    } finally { setSavingPw(false); }
  };

  return (
    <div className="page-content">
      <div className="container" style={{ maxWidth:'800px' }}>
        <h1 className="mb-6">My Profile</h1>

        <div className="profile-tabs">
          <button className={`profile-tab ${activeTab==='profile'?'active':''}`} onClick={() => setActiveTab('profile')}>Profile Info</button>
          <button className={`profile-tab ${activeTab==='security'?'active':''}`} onClick={() => setActiveTab('security')}>Security</button>
        </div>

        {activeTab === 'profile' && (
          <form onSubmit={handleSave} className="card">
            <h3 className="mb-4">Personal Information</h3>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Full Name</label>
                <input className="form-input" name="name" value={form.name} onChange={handleChange} />
              </div>
              <div className="form-group">
                <label className="form-label">Phone Number</label>
                <input className="form-input" name="phone" value={form.phone} onChange={handleChange} />
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Date of Birth</label>
                <input className="form-input" type="date" name="date_of_birth" value={form.date_of_birth} onChange={handleChange} />
              </div>
              <div className="form-group">
                <label className="form-label">Gender</label>
                <select className="form-input" name="gender" value={form.gender} onChange={handleChange}>
                  <option value="">Select</option>
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="other">Other</option>
                  <option value="prefer_not_to_say">Prefer not to say</option>
                </select>
              </div>
            </div>

            <hr className="divider" />
            <h3 className="mb-4">Academic Details</h3>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Current Class</label>
                <select className="form-input" name="current_class" value={form.current_class} onChange={handleChange}>
                  <option value="">Select</option>
                  {CLASSES.map(c => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Stream</label>
                <select className="form-input" name="stream" value={form.stream} onChange={handleChange}>
                  <option value="">Select</option>
                  {STREAMS.map(s => <option key={s}>{s}</option>)}
                </select>
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">School / College</label>
              <input className="form-input" name="school_college" value={form.school_college} onChange={handleChange} />
            </div>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">City</label>
                <input className="form-input" name="city" value={form.city} onChange={handleChange} />
              </div>
              <div className="form-group">
                <label className="form-label">State</label>
                <input className="form-input" name="state" value={form.state} onChange={handleChange} />
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Academic Percentage / CGPA</label>
                <input className="form-input" type="number" name="academic_percentage" value={form.academic_percentage} onChange={handleChange} />
              </div>
              <div className="form-group">
                <label className="form-label">Parent Name</label>
                <input className="form-input" name="parent_name" value={form.parent_name} onChange={handleChange} />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Parent Phone</label>
              <input className="form-input" name="parent_phone" value={form.parent_phone} onChange={handleChange} style={{ maxWidth:'240px' }} />
            </div>

            <hr className="divider" />
            <h3 className="mb-4">Interests & Goals</h3>
            <div className="form-group">
              <label className="form-label">Your Interests</label>
              <div className="interest-picker">
                {INTERESTS_LIST.map(i => (
                  <button key={i} type="button" className={`interest-tag ${selectedInterests.includes(i) ? 'selected' : ''}`} onClick={() => toggleInterest(i)}>{i}</button>
                ))}
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Career Goals</label>
              <textarea className="form-input" name="career_goals" rows={3} value={form.career_goals} onChange={handleChange} placeholder="Describe your career aspirations..." />
            </div>
            <div className="form-group">
              <label className="form-label">Challenges / Concerns</label>
              <textarea className="form-input" name="challenges" rows={3} value={form.challenges} onChange={handleChange} placeholder="What challenges are you facing?" />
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

export default StudentProfile;
