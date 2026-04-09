import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { register } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { toast } from 'react-toastify';
import './Auth.css';

// Simple math CAPTCHA
const generateCaptcha = () => {
  const a = Math.floor(Math.random() * 9) + 1;
  const b = Math.floor(Math.random() * 9) + 1;
  const ops = ['+', '-', '×'];
  const op = ops[Math.floor(Math.random() * 3)];
  let answer;
  if (op === '+') answer = a + b;
  else if (op === '-') answer = Math.max(a, b) - Math.min(a, b);
  else answer = a * b;
  const q = op === '-' ? `${Math.max(a,b)} - ${Math.min(a,b)}` : `${a} ${op} ${b}`;
  return { question: q, answer };
};

const STREAMS = ['Science (PCM)','Science (PCB)','Science (PCMB)','Commerce','Arts/Humanities','Vocational'];
const CLASSES = ['Class 8','Class 9','Class 10','Class 11','Class 12','Diploma','Undergraduate','Postgraduate','Other'];
const INTERESTS_LIST = ['Engineering','Medicine','Architecture','Law','Commerce & Finance','Arts & Design','Teaching','Government Services','Research','Journalism','Sports','Entrepreneurship'];

const Register = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [captcha, setCaptcha] = useState(generateCaptcha());
  const [captchaInput, setCaptchaInput] = useState('');
  const [captchaError, setCaptchaError] = useState('');
  const [selectedInterests, setSelectedInterests] = useState([]);

  const [form, setForm] = useState({
    name: '', email: '', password: '', confirmPassword: '', phone: '',
    date_of_birth: '', gender: '', current_class: '', stream: '',
    school_college: '', city: '', state: '',
    career_goals: '', challenges: '', parent_name: '', parent_phone: '',
    academic_percentage: ''
  });
  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(p => ({ ...p, [name]: value }));
    if (errors[name]) setErrors(p => ({ ...p, [name]: '' }));
  };

  const toggleInterest = (interest) => {
    setSelectedInterests(prev =>
      prev.includes(interest) ? prev.filter(i => i !== interest) : [...prev, interest]
    );
  };

  const validateStep1 = () => {
    const errs = {};
    if (!form.name.trim()) errs.name = 'Full name is required';
    if (!form.email.trim()) errs.email = 'Email is required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) errs.email = 'Invalid email address';
    if (!form.password) errs.password = 'Password is required';
    else if (form.password.length < 6) errs.password = 'Minimum 6 characters';
    if (form.password !== form.confirmPassword) errs.confirmPassword = 'Passwords do not match';
    if (!form.phone) errs.phone = 'Phone number is required';
    else if (!/^\d{10}$/.test(form.phone)) errs.phone = 'Enter valid 10-digit phone number';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const validateStep2 = () => {
    const errs = {};
    if (!form.current_class) errs.current_class = 'Current class is required';
    if (!form.city.trim()) errs.city = 'City is required';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const validateCaptcha = () => {
    if (parseInt(captchaInput) !== captcha.answer) {
      setCaptchaError('Incorrect answer. Please try again.');
      setCaptcha(generateCaptcha());
      setCaptchaInput('');
      return false;
    }
    return true;
  };

  const handleNext = () => {
    if (step === 1 && validateStep1()) setStep(2);
    if (step === 2 && validateStep2()) setStep(3);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateCaptcha()) return;

    setLoading(true);
    try {
      const payload = { ...form, interests: selectedInterests.join(',') };
      delete payload.confirmPassword;
      const res = await register(payload);
      login(res.data.token, res.data.user);
      toast.success('Welcome to GuidanceHub! 🎉');
      navigate('/student');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const progressPct = step === 1 ? 33 : step === 2 ? 66 : 100;

  return (
    <div className="auth-page">
      <div className="auth-card auth-card-wide">
        <div className="auth-brand">
          <Link to="/" className="auth-logo-link">
            <div className="brand-logo-auth">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
            </div>
            GuidanceHub
          </Link>
        </div>

        <div className="auth-progress">
          <div className="progress-bar"><div className="progress-fill" style={{ width: `${progressPct}%` }} /></div>
          <div className="progress-steps">
            {['Account','Profile','Verification'].map((s, i) => (
              <span key={s} className={`progress-step ${step > i ? 'done' : step === i+1 ? 'active' : ''}`}>{s}</span>
            ))}
          </div>
        </div>

        {/* STEP 1 - Account Details */}
        {step === 1 && (
          <div className="auth-step">
            <h2>Create Your Account</h2>
            <p className="auth-sub">Enter your login details</p>
            <div className="form-group">
              <label className="form-label">Full Name <span className="required">*</span></label>
              <input className={`form-input ${errors.name ? 'error' : ''}`} name="name" placeholder="e.g. Arjun Reddy" value={form.name} onChange={handleChange} />
              {errors.name && <p className="form-error">{errors.name}</p>}
            </div>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Email Address <span className="required">*</span></label>
                <input className={`form-input ${errors.email ? 'error' : ''}`} type="email" name="email" placeholder="your@email.com" value={form.email} onChange={handleChange} />
                {errors.email && <p className="form-error">{errors.email}</p>}
              </div>
              <div className="form-group">
                <label className="form-label">Phone Number <span className="required">*</span></label>
                <input className={`form-input ${errors.phone ? 'error' : ''}`} name="phone" placeholder="10-digit mobile number" value={form.phone} onChange={handleChange} />
                {errors.phone && <p className="form-error">{errors.phone}</p>}
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Password <span className="required">*</span></label>
                <input className={`form-input ${errors.password ? 'error' : ''}`} type="password" name="password" placeholder="Min 6 characters" value={form.password} onChange={handleChange} />
                {errors.password && <p className="form-error">{errors.password}</p>}
              </div>
              <div className="form-group">
                <label className="form-label">Confirm Password <span className="required">*</span></label>
                <input className={`form-input ${errors.confirmPassword ? 'error' : ''}`} type="password" name="confirmPassword" placeholder="Repeat password" value={form.confirmPassword} onChange={handleChange} />
                {errors.confirmPassword && <p className="form-error">{errors.confirmPassword}</p>}
              </div>
            </div>
            <button className="btn btn-primary btn-full mt-2" onClick={handleNext}>Continue →</button>
            <p className="auth-footer-text">Already have an account? <Link to="/login">Login here</Link></p>
          </div>
        )}

        {/* STEP 2 - Academic Profile */}
        {step === 2 && (
          <div className="auth-step">
            <h2>Your Academic Profile</h2>
            <p className="auth-sub">Help us personalize your counselling experience</p>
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
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Current Class / Level <span className="required">*</span></label>
                <select className={`form-input ${errors.current_class ? 'error' : ''}`} name="current_class" value={form.current_class} onChange={handleChange}>
                  <option value="">Select class</option>
                  {CLASSES.map(c => <option key={c}>{c}</option>)}
                </select>
                {errors.current_class && <p className="form-error">{errors.current_class}</p>}
              </div>
              <div className="form-group">
                <label className="form-label">Stream / Subject</label>
                <select className="form-input" name="stream" value={form.stream} onChange={handleChange}>
                  <option value="">Select stream</option>
                  {STREAMS.map(s => <option key={s}>{s}</option>)}
                </select>
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">School / College Name</label>
              <input className="form-input" name="school_college" placeholder="Name of your institution" value={form.school_college} onChange={handleChange} />
            </div>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">City <span className="required">*</span></label>
                <input className={`form-input ${errors.city ? 'error' : ''}`} name="city" placeholder="Your city" value={form.city} onChange={handleChange} />
                {errors.city && <p className="form-error">{errors.city}</p>}
              </div>
              <div className="form-group">
                <label className="form-label">State</label>
                <input className="form-input" name="state" placeholder="Your state" value={form.state} onChange={handleChange} />
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Academic Percentage / CGPA</label>
                <input className="form-input" type="number" name="academic_percentage" placeholder="e.g. 85.5" value={form.academic_percentage} onChange={handleChange} />
              </div>
              <div className="form-group">
                <label className="form-label">Parent / Guardian Name</label>
                <input className="form-input" name="parent_name" placeholder="Parent's full name" value={form.parent_name} onChange={handleChange} />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Your Interests (select all that apply)</label>
              <div className="interest-picker">
                {INTERESTS_LIST.map(i => (
                  <button key={i} type="button"
                    className={`interest-tag ${selectedInterests.includes(i) ? 'selected' : ''}`}
                    onClick={() => toggleInterest(i)}>
                    {i}
                  </button>
                ))}
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Career Goals</label>
              <textarea className="form-input" name="career_goals" rows={3} placeholder="What do you want to achieve? Which career are you aiming for?" value={form.career_goals} onChange={handleChange} />
            </div>
            <div className="flex gap-3">
              <button className="btn btn-outline-gray" onClick={() => setStep(1)}>← Back</button>
              <button className="btn btn-primary flex-1" onClick={handleNext}>Continue →</button>
            </div>
          </div>
        )}

        {/* STEP 3 - CAPTCHA + Submit */}
        {step === 3 && (
          <form className="auth-step" onSubmit={handleSubmit}>
            <h2>Verify You're Human</h2>
            <p className="auth-sub">One last step before we create your account</p>
            <div className="review-box">
              <div className="review-item"><span>Name:</span><strong>{form.name}</strong></div>
              <div className="review-item"><span>Email:</span><strong>{form.email}</strong></div>
              <div className="review-item"><span>Class:</span><strong>{form.current_class}</strong></div>
              <div className="review-item"><span>City:</span><strong>{form.city}</strong></div>
              {selectedInterests.length > 0 && <div className="review-item"><span>Interests:</span><strong>{selectedInterests.slice(0,3).join(', ')}{selectedInterests.length > 3 ? '...' : ''}</strong></div>}
            </div>
            <div className="captcha-box">
              <p className="captcha-label">Solve this to verify:</p>
              <div className="captcha-question">{captcha.question} = ?</div>
              <input
                className={`form-input captcha-input ${captchaError ? 'error' : ''}`}
                type="number" placeholder="Your answer"
                value={captchaInput} onChange={e => { setCaptchaInput(e.target.value); setCaptchaError(''); }}
              />
              {captchaError && <p className="form-error">{captchaError}</p>}
              <button type="button" className="refresh-captcha" onClick={() => { setCaptcha(generateCaptcha()); setCaptchaInput(''); setCaptchaError(''); }}>
                🔄 New question
              </button>
            </div>
            <div className="flex gap-3">
              <button type="button" className="btn btn-outline-gray" onClick={() => setStep(2)}>← Back</button>
              <button type="submit" className="btn btn-primary flex-1" disabled={loading || !captchaInput}>
                {loading ? 'Creating Account...' : '🎉 Create My Account'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default Register;
