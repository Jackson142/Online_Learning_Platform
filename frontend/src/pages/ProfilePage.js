import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { updateMe, uploadAvatar } from '../services/api';
import toast from 'react-hot-toast';
import { Camera, Save, User, Mail, Phone, FileText, Lock, Eye, EyeOff } from 'lucide-react';

export default function ProfilePage() {
  const { user, updateUser } = useAuth();
  const [form, setForm] = useState({
    firstName: user?.firstName || '',
    lastName: user?.lastName || '',
    bio: user?.bio || '',
    phone: user?.phone || '',
    password: '',
    confirmPassword: '',
  });
  const [showPw, setShowPw] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [activeTab, setActiveTab] = useState('profile');

  const handleSave = async (e) => {
    e.preventDefault();
    if (form.password && form.password !== form.confirmPassword) {
      toast.error('Passwords do not match'); return;
    }
    if (form.password && form.password.length < 6) {
      toast.error('Password must be at least 6 characters'); return;
    }
    setSaving(true);
    try {
      const payload = { firstName: form.firstName, lastName: form.lastName, bio: form.bio, phone: form.phone };
      if (form.password) payload.password = form.password;
      const res = await updateMe(payload);
      updateUser(res.data);
      toast.success('Profile updated!');
      setForm(f => ({ ...f, password: '', confirmPassword: '' }));
    } catch (err) {
      toast.error('Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  const handleAvatarChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      const res = await uploadAvatar(formData);
      updateUser({ profilePicture: res.data.url });
      toast.success('Avatar updated!');
    } catch {
      toast.error('Failed to upload avatar');
    } finally {
      setUploading(false);
    }
  };

  const avatarUrl = user?.profilePicture
    ? (user.profilePicture.startsWith('http') ? user.profilePicture : `http://localhost:8080${user.profilePicture}`)
    : null;

  const tabs = ['profile', 'security'];

  return (
    <div style={{ padding: '36px 0 60px' }}>
      <div className="page-container" style={{ maxWidth: 760 }}>
        <h1 style={{ fontSize: 34, marginBottom: 4 }}>My Profile</h1>
        <p style={{ color: 'var(--ink-faint)', marginBottom: 32, fontSize: 15 }}>Manage your account details</p>

        {/* Tabs */}
        <div style={{ display: 'flex', gap: 4, marginBottom: 28, background: 'var(--surface-2)', padding: 4, borderRadius: 10, width: 'fit-content', border: '1.5px solid var(--border)' }}>
          {tabs.map(tab => (
            <button key={tab} onClick={() => setActiveTab(tab)} style={{
              padding: '8px 20px', borderRadius: 8, border: 'none', fontFamily: 'inherit',
              fontSize: 14, fontWeight: 600, cursor: 'pointer', transition: 'all 0.15s',
              background: activeTab === tab ? 'white' : 'transparent',
              color: activeTab === tab ? 'var(--violet)' : 'var(--ink-faint)',
              boxShadow: activeTab === tab ? 'var(--shadow-sm)' : 'none',
              textTransform: 'capitalize'
            }}>{tab}</button>
          ))}
        </div>

        <form onSubmit={handleSave}>
          {activeTab === 'profile' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
              {/* Avatar section */}
              <div className="card" style={{ padding: 28 }}>
                <h2 style={{ fontSize: 18, marginBottom: 20, fontFamily: 'sans-serif', fontWeight: 700 }}>Profile Picture</h2>
                <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
                  <div style={{ position: 'relative' }}>
                    <div style={{
                      width: 96, height: 96, borderRadius: '50%', overflow: 'hidden',
                      background: 'var(--violet)', display: 'flex', alignItems: 'center', justifyContent: 'center',
                      border: '3px solid var(--violet-pale)'
                    }}>
                      {avatarUrl
                        ? <img src={avatarUrl} alt="avatar" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                        : <span style={{ fontSize: 32, fontWeight: 700, color: 'white' }}>{user?.firstName?.[0]}{user?.lastName?.[0]}</span>
                      }
                    </div>
                    <label htmlFor="avatar-upload" style={{
                      position: 'absolute', bottom: 0, right: 0, width: 30, height: 30,
                      background: 'var(--violet)', borderRadius: '50%', display: 'flex', alignItems: 'center',
                      justifyContent: 'center', cursor: 'pointer', border: '2px solid white'
                    }}>
                      <Camera size={14} color="white" />
                      <input id="avatar-upload" type="file" accept="image/*" onChange={handleAvatarChange} style={{ display: 'none' }} />
                    </label>
                  </div>
                  <div>
                    <p style={{ fontSize: 15, fontWeight: 600 }}>{user?.firstName} {user?.lastName}</p>
                    <p style={{ fontSize: 13, color: 'var(--ink-faint)', marginTop: 3 }}>{user?.email}</p>
                    <span className={`badge ${user?.role === 'ADMIN' ? 'badge-ruby' : user?.role === 'INSTRUCTOR' ? 'badge-amber' : 'badge-violet'}`} style={{ marginTop: 8 }}>
                      {user?.role}
                    </span>
                    {uploading && <p style={{ fontSize: 12, color: 'var(--violet)', marginTop: 6 }}>Uploading…</p>}
                  </div>
                </div>
              </div>

              {/* Personal info */}
              <div className="card" style={{ padding: 28 }}>
                <h2 style={{ fontSize: 18, marginBottom: 20, fontFamily: 'sans-serif', fontWeight: 700 }}>Personal Information</h2>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                    <div>
                      <label style={{ fontSize: 13, fontWeight: 600, color: 'var(--ink-muted)', display: 'flex', gap: 6, alignItems: 'center', marginBottom: 6 }}>
                        <User size={13} /> First Name
                      </label>
                      <input value={form.firstName} onChange={e => setForm({ ...form, firstName: e.target.value })} required />
                    </div>
                    <div>
                      <label style={{ fontSize: 13, fontWeight: 600, color: 'var(--ink-muted)', display: 'flex', gap: 6, alignItems: 'center', marginBottom: 6 }}>
                        <User size={13} /> Last Name
                      </label>
                      <input value={form.lastName} onChange={e => setForm({ ...form, lastName: e.target.value })} required />
                    </div>
                  </div>

                  <div>
                    <label style={{ fontSize: 13, fontWeight: 600, color: 'var(--ink-muted)', display: 'flex', gap: 6, alignItems: 'center', marginBottom: 6 }}>
                      <Mail size={13} /> Email
                    </label>
                    <input value={user?.email} disabled style={{ opacity: 0.6 }} />
                    <p style={{ fontSize: 11, color: 'var(--ink-faint)', marginTop: 4 }}>Email cannot be changed</p>
                  </div>

                  <div>
                    <label style={{ fontSize: 13, fontWeight: 600, color: 'var(--ink-muted)', display: 'flex', gap: 6, alignItems: 'center', marginBottom: 6 }}>
                      <Phone size={13} /> Phone Number
                    </label>
                    <input value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} placeholder="+1 (555) 000-0000" />
                  </div>

                  <div>
                    <label style={{ fontSize: 13, fontWeight: 600, color: 'var(--ink-muted)', display: 'flex', gap: 6, alignItems: 'center', marginBottom: 6 }}>
                      <FileText size={13} /> Bio
                    </label>
                    <textarea value={form.bio} onChange={e => setForm({ ...form, bio: e.target.value })}
                      placeholder="Tell others about yourself…" rows={4}
                      style={{ resize: 'vertical', fontFamily: 'inherit' }} />
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'security' && (
            <div className="card" style={{ padding: 28 }}>
              <h2 style={{ fontSize: 18, marginBottom: 6, fontFamily: 'sans-serif', fontWeight: 700 }}>Change Password</h2>
              <p style={{ fontSize: 14, color: 'var(--ink-faint)', marginBottom: 24 }}>Leave blank to keep your current password</p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16, maxWidth: 400 }}>
                <div>
                  <label style={{ fontSize: 13, fontWeight: 600, color: 'var(--ink-muted)', display: 'flex', gap: 6, alignItems: 'center', marginBottom: 6 }}>
                    <Lock size={13} /> New Password
                  </label>
                  <div style={{ position: 'relative' }}>
                    <input type={showPw ? 'text' : 'password'} value={form.password}
                      onChange={e => setForm({ ...form, password: e.target.value })}
                      placeholder="Min 6 characters" style={{ paddingRight: 44 }} />
                    <button type="button" onClick={() => setShowPw(s => !s)} style={{
                      position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)',
                      background: 'none', border: 'none', cursor: 'pointer', color: 'var(--ink-faint)'
                    }}>
                      {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>
                <div>
                  <label style={{ fontSize: 13, fontWeight: 600, color: 'var(--ink-muted)', marginBottom: 6, display: 'block' }}>Confirm New Password</label>
                  <input type={showPw ? 'text' : 'password'} value={form.confirmPassword}
                    onChange={e => setForm({ ...form, confirmPassword: e.target.value })}
                    placeholder="Repeat password" />
                </div>
              </div>
            </div>
          )}

          <div style={{ marginTop: 24, display: 'flex', gap: 12 }}>
            <button type="submit" className="btn btn-primary" disabled={saving} style={{ padding: '11px 24px' }}>
              <Save size={15} /> {saving ? 'Saving…' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
