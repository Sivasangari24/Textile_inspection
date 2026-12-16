import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  Eye,
  EyeOff,
  Lock,
  Mail,
  Sparkles,
  ArrowRight,
  CheckCircle,
  Loader2,
} from 'lucide-react';
import Logo from '../components/Logo';
import Modal from '../components/Modal';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const Login = () => {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [formData, setFormData] = useState({
    email: '',
    password: '',
    rememberMe: true,
  });

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formErrors, setFormErrors] = useState({});
  const [errorMessage, setErrorMessage] = useState('');

  // Forgot Password Modal State
  const [forgotModalOpen, setForgotModalOpen] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotError, setForgotError] = useState('');
  const [forgotStatus, setForgotStatus] = useState('');
  const [forgotLoading, setForgotLoading] = useState(false);

  const validate = () => {
    const errors = {};
    const cleanEmail = formData.email.trim().toLowerCase();

    if (!cleanEmail) {
      errors.email = 'Email address is required.';
    } else if (!EMAIL_REGEX.test(cleanEmail)) {
      errors.email = 'Please enter a valid email address (e.g., name@domain.com).';
    }

    if (!formData.password) {
      errors.password = 'Password is required.';
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleEmailChange = (e) => {
    const val = e.target.value;
    setFormData((prev) => ({ ...prev, email: val }));
    if (formErrors.email) {
      setFormErrors((prev) => ({ ...prev, email: '' }));
    }
    if (errorMessage) setErrorMessage('');
  };

  const handleEmailBlur = () => {
    const normalized = formData.email.trim().toLowerCase();
    if (normalized !== formData.email) {
      setFormData((prev) => ({ ...prev, email: normalized }));
    }
  };

  const handlePasswordChange = (e) => {
    const val = e.target.value;
    setFormData((prev) => ({ ...prev, password: val }));
    if (formErrors.password) {
      setFormErrors((prev) => ({ ...prev, password: '' }));
    }
    if (errorMessage) setErrorMessage('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (loading) return;

    setErrorMessage('');
    const normalizedEmail = formData.email.trim().toLowerCase();
    if (normalizedEmail !== formData.email) {
      setFormData((prev) => ({ ...prev, email: normalizedEmail }));
    }

    if (!validate()) return;

    setLoading(true);
    try {
      const result = await login(normalizedEmail, formData.password, formData.rememberMe);
      if (result.success) {
        navigate('/', { replace: true });
      } else {
        setErrorMessage(result.error);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleForgotSubmit = async (e) => {
    e.preventDefault();
    setForgotError('');
    const cleanForgot = forgotEmail.trim().toLowerCase();
    if (!cleanForgot) {
      setForgotError('Email address is required.');
      return;
    }
    if (!EMAIL_REGEX.test(cleanForgot)) {
      setForgotError('Please enter a valid email address.');
      return;
    }

    setForgotLoading(true);
    try {
      const res = await api.post('/auth/forgot-password', { email: cleanForgot });
      setForgotStatus(res.data.message || 'Reset link dispatched.');
    } catch (err) {
      setForgotError(err.response?.data?.message || 'Error processing request. Please try again.');
    } finally {
      setForgotLoading(false);
    }
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        backgroundColor: '#0b132b',
        color: '#f8fafc',
      }}
    >
      {/* Left Visual Textile Showcase Panel (Desktops) */}
      <div
        style={{
          flex: '1 1 50%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '48px 56px',
          background: 'linear-gradient(135deg, #0b132b 0%, #1e1b4b 60%, #172554 100%)',
          position: 'relative',
          overflow: 'hidden',
          borderRight: '1px solid rgba(255, 255, 255, 0.08)',
        }}
        className="login-left-panel"
      >
        <div
          style={{
            position: 'absolute',
            inset: 0,
            opacity: 0.12,
            pointerEvents: 'none',
            backgroundImage: `radial-gradient(circle at 25px 25px, #818cf8 2%, transparent 0%), radial-gradient(circle at 75px 75px, #818cf8 2%, transparent 0%)`,
            backgroundSize: '100px 100px',
          }}
        />

        <div style={{ position: 'relative', zIndex: 10 }}>
          <Logo size="lg" showText={true} />
        </div>

        <div style={{ position: 'relative', zIndex: 10, maxWidth: '480px' }}>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              padding: '6px 14px',
              borderRadius: '9999px',
              backgroundColor: 'rgba(99, 102, 241, 0.2)',
              border: '1px solid rgba(129, 140, 248, 0.3)',
              color: '#c7d2fe',
              fontSize: '13px',
              fontWeight: '600',
              marginBottom: '20px',
            }}
          >
            <Sparkles size={16} color="#fbbf24" />
            <span>Smart Fabric & Yarn QA Intelligence</span>
          </div>

          <h2
            style={{
              fontSize: '36px',
              fontWeight: '800',
              color: '#ffffff',
              lineHeight: 1.2,
              letterSpacing: '-0.03em',
              marginBottom: '16px',
            }}
          >
            Defect-Free Textiles From Yarn Spindle To Woven Roll.
          </h2>

          <p style={{ color: '#94a3b8', fontSize: '15px', lineHeight: 1.6, marginBottom: '28px' }}>
            Enterprise quality management system engineered for textile weaving mills, yarn spinning units, and international fabric inspection standards (ASTM D5430 4-Point System).
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {[
              'Pre-production yarn tenacity, count and uniformity CV% inspection',
              'ASTM 4-Point fabric inspection scoring with configurable Pass/Fail limits',
              'Traceable batch records with GSM, roll width and defect telemetry',
            ].map((text, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <CheckCircle size={18} color="#10b981" style={{ flexShrink: 0 }} />
                <span style={{ fontSize: '13px', color: '#cbd5e1' }}>{text}</span>
              </div>
            ))}
          </div>
        </div>

        <div
          style={{
            position: 'relative',
            zIndex: 10,
            display: 'flex',
            alignItems: 'center',
            gap: '16px',
            fontSize: '12px',
            color: '#64748b',
          }}
        >
          <span>ISO 9001:2015 Compliant</span>
          <span>•</span>
          <span>ASTM D5430 Standard</span>
          <span>•</span>
          <span>JWT 256-bit Secure</span>
        </div>
      </div>

      {/* Right Login Form Panel */}
      <div
        style={{
          flex: '1 1 50%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
          padding: '40px 32px',
          backgroundColor: '#0f172a',
        }}
      >
        <div style={{ width: '100%', maxWidth: '440px' }}>
          {/* Mobile Brand Header */}
          <div style={{ marginBottom: '20px' }} className="mobile-menu-btn">
            <Logo size="md" showText={true} />
          </div>

          <div style={{ marginBottom: '28px' }}>
            <h2
              style={{
                fontSize: '26px',
                fontWeight: '800',
                color: '#ffffff',
                letterSpacing: '-0.02em',
                marginBottom: '8px',
              }}
            >
              Sign In to Your Station
            </h2>
            <p style={{ fontSize: '14px', color: '#94a3b8' }}>
              Enter your registered officer email and password to access quality inspection logs.
            </p>
          </div>

          {/* Error Alert */}
          {errorMessage && (
            <div
              role="alert"
              style={{
                padding: '12px 16px',
                borderRadius: '8px',
                backgroundColor: 'rgba(239, 68, 68, 0.15)',
                border: '1px solid rgba(239, 68, 68, 0.4)',
                color: '#fca5a5',
                fontSize: '13px',
                marginBottom: '20px',
              }}
            >
              {errorMessage}
            </div>
          )}

          {/* Login Form */}
          <form onSubmit={handleSubmit} noValidate>
            {/* Email Field */}
            <div className="form-group" style={{ marginBottom: '18px' }}>
              <label
                htmlFor="login-email"
                style={{
                  display: 'block',
                  fontSize: '13px',
                  fontWeight: '600',
                  color: '#cbd5e1',
                  marginBottom: '6px',
                }}
              >
                Email Address *
              </label>
              <div style={{ position: 'relative' }}>
                <Mail
                  size={18}
                  style={{
                    position: 'absolute',
                    left: '14px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    color: '#64748b',
                  }}
                />
                <input
                  id="login-email"
                  type="email"
                  name="email"
                  autoComplete="email"
                  value={formData.email}
                  onChange={handleEmailChange}
                  onBlur={handleEmailBlur}
                  disabled={loading}
                  placeholder="name@company.com"
                  style={{
                    width: '100%',
                    padding: '12px 14px 12px 42px',
                    borderRadius: '10px',
                    backgroundColor: '#1e293b',
                    border: formErrors.email ? '1.5px solid #ef4444' : '1.5px solid #334155',
                    color: '#ffffff',
                    fontSize: '14px',
                    outline: 'none',
                    transition: 'border-color 0.2s',
                  }}
                  onFocus={(e) => (e.target.style.borderColor = '#818cf8')}
                />
              </div>
              {formErrors.email && (
                <div style={{ fontSize: '12px', color: '#f87171', marginTop: '5px' }}>
                  {formErrors.email}
                </div>
              )}
            </div>

            {/* Password Field */}
            <div className="form-group" style={{ marginBottom: '18px' }}>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  marginBottom: '6px',
                }}
              >
                <label htmlFor="login-password" style={{ fontSize: '13px', fontWeight: '600', color: '#cbd5e1' }}>
                  Password *
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setForgotModalOpen(true);
                    setForgotStatus('');
                    setForgotError('');
                  }}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: '#a5b4fc',
                    fontSize: '12px',
                    fontWeight: '600',
                    cursor: 'pointer',
                    padding: 0,
                  }}
                >
                  Forgot password?
                </button>
              </div>

              <div style={{ position: 'relative' }}>
                <Lock
                  size={18}
                  style={{
                    position: 'absolute',
                    left: '14px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    color: '#64748b',
                  }}
                />
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  autoComplete="current-password"
                  value={formData.password}
                  onChange={handlePasswordChange}
                  disabled={loading}
                  placeholder="••••••••"
                  style={{
                    width: '100%',
                    padding: '12px 44px 12px 42px',
                    borderRadius: '10px',
                    backgroundColor: '#1e293b',
                    border: formErrors.password ? '1.5px solid #ef4444' : '1.5px solid #334155',
                    color: '#ffffff',
                    fontSize: '14px',
                    outline: 'none',
                    transition: 'border-color 0.2s',
                  }}
                  onFocus={(e) => (e.target.style.borderColor = '#818cf8')}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  style={{
                    position: 'absolute',
                    right: '14px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    background: 'none',
                    border: 'none',
                    color: '#64748b',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    padding: 0,
                  }}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  title={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              {formErrors.password && (
                <div style={{ fontSize: '12px', color: '#f87171', marginTop: '5px' }}>
                  {formErrors.password}
                </div>
              )}
            </div>

            {/* Remember Me Checkbox */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                marginBottom: '24px',
                cursor: 'pointer',
              }}
              onClick={() => !loading && setFormData({ ...formData, rememberMe: !formData.rememberMe })}
            >
              <input
                type="checkbox"
                id="rememberMe"
                checked={formData.rememberMe}
                disabled={loading}
                onChange={(e) => setFormData({ ...formData, rememberMe: e.target.checked })}
                style={{
                  width: '16px',
                  height: '16px',
                  accentColor: '#6366f1',
                  cursor: 'pointer',
                }}
              />
              <label
                htmlFor="rememberMe"
                style={{
                  fontSize: '13px',
                  color: '#94a3b8',
                  cursor: 'pointer',
                  userSelect: 'none',
                }}
              >
                Remember this device for 7 days
              </label>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              style={{
                width: '100%',
                padding: '13px',
                borderRadius: '10px',
                border: 'none',
                background: 'linear-gradient(135deg, #4f46e5 0%, #6366f1 100%)',
                color: '#ffffff',
                fontSize: '15px',
                fontWeight: '700',
                cursor: loading ? 'not-allowed' : 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                boxShadow: '0 4px 12px rgba(79, 70, 229, 0.35)',
                transition: 'all 0.2s',
                opacity: loading ? 0.75 : 1,
              }}
            >
              {loading ? (
                <>
                  <Loader2 size={18} style={{ animation: 'spin 0.8s linear infinite' }} />
                  <span>Authenticating...</span>
                </>
              ) : (
                <>
                  <span>Sign In to System</span>
                  <ArrowRight size={18} />
                </>
              )}
            </button>
          </form>

          {/* Registration Link */}
          <div
            style={{
              marginTop: '24px',
              textAlign: 'center',
              fontSize: '13px',
              color: '#94a3b8',
            }}
          >
            Need an inspection officer account?{' '}
            <Link
              to="/register"
              style={{
                color: '#a5b4fc',
                fontWeight: '600',
                textDecoration: 'none',
              }}
            >
              Register here
            </Link>
          </div>
        </div>
      </div>

      {/* Forgot Password Modal */}
      <Modal
        isOpen={forgotModalOpen}
        onClose={() => setForgotModalOpen(false)}
        title="Reset Inspection Password"
        subtitle="Enter your registered email address to receive password reset instructions"
        maxWidth="480px"
      >
        <form onSubmit={handleForgotSubmit} noValidate>
          {forgotStatus ? (
            <div
              style={{
                padding: '16px',
                borderRadius: '10px',
                backgroundColor: '#ecfdf5',
                color: '#065f46',
                fontSize: '14px',
                lineHeight: 1.5,
              }}
            >
              ✓ {forgotStatus}
            </div>
          ) : (
            <>
              {forgotError && (
                <div style={{ padding: '10px', borderRadius: '8px', backgroundColor: '#fee2e2', color: '#b91c1c', fontSize: '13px', marginBottom: '14px' }}>
                  {forgotError}
                </div>
              )}
              <div className="form-group">
                <label className="form-label">Registered Email *</label>
                <input
                  type="email"
                  className="form-control"
                  placeholder="name@company.com"
                  value={forgotEmail}
                  onChange={(e) => setForgotEmail(e.target.value)}
                  required
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '20px' }}>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setForgotModalOpen(false)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={forgotLoading}
                >
                  {forgotLoading ? 'Processing...' : 'Send Reset Link'}
                </button>
              </div>
            </>
          )}
        </form>
      </Modal>
    </div>
  );
};

export default Login;
