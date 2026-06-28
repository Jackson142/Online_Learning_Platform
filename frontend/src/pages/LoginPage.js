import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { login as loginApi } from '../services/api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { BookOpen, Eye, EyeOff, ArrowRight } from 'lucide-react';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);

  const handle = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await loginApi(form);
      login(res.data);
      toast.success(`Welcome back, ${res.data.firstName}!`);
      navigate(res.data.role === 'ADMIN' ? '/admin' : '/');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid email or password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', background: 'var(--surface-2)' }}>
      {/* Left panel */}
      <div style={{
        flex: 1, background: 'linear-gradient(145deg, #0f0e17 0%, var(--violet) 100%)',
        display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: '60px',
        position: 'relative', overflow: 'hidden'
      }} className="auth-panel">
        <div style={{ position: 'absolute', top: -100, right: -100, width: 400, height: 400, background: 'radial-gradient(circle, rgba(162,155,254,0.3) 0%, transparent 70%)', borderRadius: '50%' }} />
        <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 60, textDecoration: 'none' }}>
          <div style={{ width: 40, height: 40, background: 'rgba(255,255,255,0.15)', borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <BookOpen size={22} color="white" />
          </div>
          <span style={{ fontSize: 22, fontWeight: 700, fontFamily: 'Fraunces', color: 'white' }}>LearnFlow</span>
        </Link>
        <h2 style={{ fontSize: 42, color: 'white', marginBottom: 16, lineHeight: 1.15 }}>Learn from the<br /><span style={{ fontStyle: 'italic', color: 'var(--violet-light)' }}>best minds</span></h2>
        <p style={{ color: 'rgba(255,255,255,0.65)', fontSize: 16, lineHeight: 1.7, maxWidth: 380 }}>
          Access hundreds of expert-led courses and grow your skills at your own pace.
        </p>
        <div style={{ marginTop: 48, display: 'flex', flexDirection: 'column', gap: 16 }}>
          {['Expert instructors from top companies', 'Learn at your own pace', 'Earn career certificates'].map(f => (
            <div key={f} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <div style={{ width: 6, height: 6, background: 'var(--violet-light)', borderRadius: '50%' }} />
              <span style={{ color: 'rgba(255,255,255,0.8)', fontSize: 14 }}>{f}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Right panel */}
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px' }}>
        <div style={{ width: '100%', maxWidth: 420 }}>
          <h1 style={{ fontSize: 32, marginBottom: 8 }}>Welcome back</h1>
          <p style={{ color: 'var(--ink-faint)', marginBottom: 36, fontSize: 15 }}>Sign in to continue your learning journey</p>

          <form onSubmit={handle} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div>
              <label style={{ fontSize: 13, fontWeight: 600, color: 'var(--ink-muted)', display: 'block', marginBottom: 6 }}>Email</label>
              <input type="email" placeholder="you@example.com" value={form.email}
                onChange={e => setForm({ ...form, email: e.target.value })} required />
            </div>
            <div>
              <label style={{ fontSize: 13, fontWeight: 600, color: 'var(--ink-muted)', display: 'block', marginBottom: 6 }}>Password</label>
              <div style={{ position: 'relative' }}>
                <input type={showPw ? 'text' : 'password'} placeholder="••••••••" value={form.password}
                  onChange={e => setForm({ ...form, password: e.target.value })} required
                  style={{ paddingRight: 44 }} />
                <button type="button" onClick={() => setShowPw(!showPw)} style={{
                  position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)',
                  color: 'var(--ink-faint)', background: 'none', border: 'none', cursor: 'pointer'
                }}>
                  {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button type="submit" className="btn btn-primary" disabled={loading}
              style={{ padding: '13px', fontSize: 15, justifyContent: 'center', marginTop: 8 }}>
              {loading ? 'Signing in...' : <>Sign In <ArrowRight size={16} /></>}
            </button>
          </form>

          <p style={{ textAlign: 'center', marginTop: 24, fontSize: 14, color: 'var(--ink-faint)' }}>
            Don't have an account? <Link to="/register" style={{ color: 'var(--violet)', fontWeight: 600 }}>Create one free</Link>
          </p>

          {/* Demo accounts */}
          <div style={{ marginTop: 32, padding: 16, background: 'var(--surface-2)', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)' }}>
            <p style={{ fontSize: 12, fontWeight: 700, color: 'var(--ink-muted)', marginBottom: 10, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Demo Accounts</p>
            {[
              { label: 'Student', email: 'student@demo.com', pw: 'demo123' },
              { label: 'Instructor', email: 'instructor@demo.com', pw: 'demo123' },
              { label: 'Admin', email: 'admin@demo.com', pw: 'demo123' },
            ].map(({ label, email, pw }) => (
              <button key={label} onClick={() => setForm({ email, password: pw })} style={{
                display: 'flex', gap: 10, alignItems: 'center', width: '100%', padding: '7px 10px',
                borderRadius: 6, fontSize: 13, color: 'var(--ink-muted)', cursor: 'pointer',
                background: 'none', border: 'none', fontFamily: 'inherit', transition: 'background 0.15s'
              }}
              onMouseEnter={e => e.currentTarget.style.background = 'var(--surface-3)'}
              onMouseLeave={e => e.currentTarget.style.background = 'none'}>
                <span className={`badge ${label === 'Admin' ? 'badge-ruby' : label === 'Instructor' ? 'badge-amber' : 'badge-violet'}`} style={{ fontSize: 11 }}>{label}</span>
                <span style={{ opacity: 0.7 }}>{email}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      <style>{`@media(max-width:768px){.auth-panel{display:none!important}}`}</style>
    </div>
  );
}
