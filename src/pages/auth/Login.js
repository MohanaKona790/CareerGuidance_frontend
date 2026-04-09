import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { login as loginApi } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { toast } from 'react-toastify';
import './Auth.css';

const generateCaptcha = () => {
  const a = Math.floor(Math.random() * 9) + 1;
  const b = Math.floor(Math.random() * 9) + 1;
  return { question: `${a} + ${b}`, answer: a + b };
};

const Login = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();
  const [form, setForm] = useState({ email: '', password: '' });
  const [captcha, setCaptcha] = useState(generateCaptcha());
  const [captchaInput, setCaptchaInput] = useState('');
  const [captchaError, setCaptchaError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const from = location.state?.from?.pathname;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (parseInt(captchaInput) !== captcha.answer) {
      setCaptchaError('Incorrect answer.');
      setCaptcha(generateCaptcha());
      setCaptchaInput('');
      return;
    }
    setLoading(true);
    try {
      const res = await loginApi(form);
      login(res.data.token, res.data.user);
      toast.success(`Welcome back, ${res.data.user.name.split(' ')[0]}! 👋`);
      const role = res.data.user.role;
      const dest = from || (role === 'admin' ? '/admin' : role === 'counsellor' ? '/counsellor' : '/student');
      navigate(dest, { replace: true });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed. Please check your credentials.');
      setCaptcha(generateCaptcha());
      setCaptchaInput('');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-brand">
          <Link to="/" className="auth-logo-link">
            <div className="brand-logo-auth">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
            </div>
            GuidanceHub
          </Link>
        </div>
        <h2>Welcome Back</h2>
        <p className="auth-sub">Sign in to your account</p>

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-group">
            <label className="form-label">Email Address</label>
            <input className="form-input" type="email" placeholder="your@email.com"
              value={form.email} onChange={e => setForm(p => ({ ...p, email: e.target.value }))} required />
          </div>
          <div className="form-group">
            <label className="form-label">Password</label>
            <div className="password-wrap">
              <input className="form-input" type={showPassword ? 'text' : 'password'}
                placeholder="Your password"
                value={form.password} onChange={e => setForm(p => ({ ...p, password: e.target.value }))} required />
              <button type="button" className="password-toggle" onClick={() => setShowPassword(!showPassword)}>
                {showPassword ? '🙈' : '👁'}
              </button>
            </div>
          </div>

          <div className="captcha-box">
            <p className="captcha-label">Security Check: {captcha.question} = ?</p>
            <input className={`form-input captcha-input ${captchaError ? 'error' : ''}`}
              type="number" placeholder="Answer"
              value={captchaInput} onChange={e => { setCaptchaInput(e.target.value); setCaptchaError(''); }} />
            {captchaError && <p className="form-error">{captchaError}</p>}
            <button type="button" className="refresh-captcha" onClick={() => { setCaptcha(generateCaptcha()); setCaptchaInput(''); setCaptchaError(''); }}>🔄 New</button>
          </div>

          <button type="submit" className="btn btn-primary btn-full mt-4" disabled={loading || !captchaInput}>
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <div className="demo-accounts">
          <p className="demo-title">Demo Accounts — click to auto-fill</p>
          <div className="demo-list">
            <button onClick={() => setForm({ email: 'admin@platform.com', password: 'Admin@123' })} className="demo-btn" title="Password: Admin@123">Admin</button>
            <button onClick={() => setForm({ email: 'priya.sharma@platform.com', password: 'Counsellor@123' })} className="demo-btn" title="Password: Counsellor@123">Counsellor</button>
            <button onClick={() => setForm({ email: 'arjun.reddy@gmail.com', password: 'Student@123' })} className="demo-btn" title="Password: Student@123">Student</button>
          </div>
          <p style={{ fontSize: '11px', color: '#888', marginTop: '6px' }}>Admin: <code>Admin@123</code> &nbsp;|&nbsp; Counsellor: <code>Counsellor@123</code> &nbsp;|&nbsp; Student: <code>Student@123</code></p>
        </div>

        <p className="auth-footer-text">
          New student? <Link to="/register">Register free →</Link>
        </p>
      </div>
    </div>
  );
};

export default Login;
