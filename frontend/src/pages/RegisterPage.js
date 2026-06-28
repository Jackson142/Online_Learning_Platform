import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { register as registerApi } from '../services/api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { BookOpen, Eye, EyeOff, ArrowRight, GraduationCap, Layers } from 'lucide-react';

export default function RegisterPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ firstName: '', lastName: '', email: '', password: '', role: 'STUDENT' });
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);

  const handle = async (e) => {
    e.preventDefault();
    if (form.password.length < 6) { toast.error('Password must be at least 6 characters'); return; }
    setLoading(true);
    try {
      const res = await registerApi(form);
      login(res.data);
      toast.success('Account created! Welcome to LearnFlow 🎉');
      navigate('/');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--surface-2)', padding: '40px 24px' }}>
      <div style={{ width: '100%', maxWidth: 520 }}>
        <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 32, textDecoration: 'none', justifyContent: 'center' }}>
          <div style={{ width: 40, height: 40, background: 'var(--violet)', borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <BookOpen size={22} color="white" />
          </div>
          <span style={{ fontSize: 22, fontWeight: 700, fontFamily: 'Fraunces', color: 'var(--ink)' }}>LearnFlow</span>
        </Link>

        <div className="card" style={{ padding: 36 }}>
          <h1 style={{ fontSize: 28, marginBottom: 6, textAlign: 'center' }}>Create your account</h1>
          <p style={{ color: 'var(--ink-faint)', marginBottom: 28, textAlign: 'center', fontSize: 14 }}>Join thousands of learners worldwide</p>

          {/* Role selector */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 24 }}>
            {[
              { value: 'STUDENT', icon: GraduationCap, label: 'Student', desc: 'Learn new skills' },
              { value: 'INSTRUCTOR', icon: Layers, label: 'Instructor', desc: 'Teach & earn' }
            ].map(({ value, icon: Icon, label, desc }) => (
              <button key={value} type="button" onClick={() => setForm({ ...form, role: value })} style={{
                padding: '14px 12px', borderRadius: 'var(--radius-sm)', border: `2px solid ${form.role === value ? 'var(--violet)' : 'var(--border)'}`,
                background: form.role === value ? 'var(--violet-pale)' : 'transparent',
                cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, transition: 'all 0.15s'
              }}>
                <Icon size={20} color={form.role === value ? 'var(--violet)' : 'var(--ink-faint)'} />
                <span style={{ fontSize: 14, fontWeight: 700, color: form.role === value ? 'var(--violet)' : 'var(--ink)' }}>{label}</span>
                <span style={{ fontSize: 12, color: 'var(--ink-faint)' }}>{desc}</span>
              </button>
            ))}
          </div>

          <form onSubmit={handle} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div>
                <label style={{ fontSize: 13, fontWeight: 600, color: 'var(--ink-muted)', display: 'block', marginBottom: 5 }}>First Name</label>
                <input type="text" placeholder="John" value={form.firstName}
                  onChange={e => setForm({ ...form, firstName: e.target.value })} required />
              </div>
              <div>
                <label style={{ fontSize: 13, fontWeight: 600, color: 'var(--ink-muted)', display: 'block', marginBottom: 5 }}>Last Name</label>
                <input type="text" placeholder="Doe" value={form.lastName}
                  onChange={e => setForm({ ...form, lastName: e.target.value })} required />
              </div>
            </div>
            <div>
              <label style={{ fontSize: 13, fontWeight: 600, color: 'var(--ink-muted)', display: 'block', marginBottom: 5 }}>Email</label>
              <input type="email" placeholder="you@example.com" value={form.email}
                onChange={e => setForm({ ...form, email: e.target.value })} required />
            </div>
            <div>
              <label style={{ fontSize: 13, fontWeight: 600, color: 'var(--ink-muted)', display: 'block', marginBottom: 5 }}>Password</label>
              <div style={{ position: 'relative' }}>
                <input type={showPw ? 'text' : 'password'} placeholder="Min 6 characters" value={form.password}
                  onChange={e => setForm({ ...form, password: e.target.value })} required style={{ paddingRight: 44 }} />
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
              {loading ? 'Creating account...' : <>Create Account <ArrowRight size={16} /></>}
            </button>
          </form>

          <p style={{ textAlign: 'center', marginTop: 20, fontSize: 14, color: 'var(--ink-faint)' }}>
            Already have an account? <Link to="/login" style={{ color: 'var(--violet)', fontWeight: 600 }}>Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
