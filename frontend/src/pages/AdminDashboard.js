import React, { useEffect, useState } from 'react';
import { getAdminStats, getAllUsers, toggleUser, changeRole, getCourses, deleteCourse } from '../services/api';
import toast from 'react-hot-toast';
import { Users, BookOpen, TrendingUp, BarChart2, Shield, UserCheck, Trash2, ToggleLeft, ToggleRight, ChevronDown } from 'lucide-react';

const TABS = ['Overview', 'Users', 'Courses'];

export default function AdminDashboard() {
  const [tab, setTab] = useState('Overview');
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      getAdminStats(),
      getAllUsers(),
      getCourses({ size: 50 })
    ]).then(([statsRes, usersRes, coursesRes]) => {
      setStats(statsRes.data);
      setUsers(usersRes.data || []);
      setCourses(coursesRes.data.content || []);
    }).finally(() => setLoading(false));
  }, []);

  const handleToggleUser = async (id) => {
    try {
      await toggleUser(id);
      setUsers(prev => prev.map(u => u.id === id ? { ...u, enabled: !u.enabled } : u));
      toast.success('User status updated');
    } catch { toast.error('Failed to update user'); }
  };

  const handleRoleChange = async (id, role) => {
    try {
      await changeRole(id, role);
      setUsers(prev => prev.map(u => u.id === id ? { ...u, role } : u));
      toast.success('Role updated');
    } catch { toast.error('Failed to change role'); }
  };

  const handleDeleteCourse = async (id) => {
    if (!window.confirm('Delete this course? This cannot be undone.')) return;
    try {
      await deleteCourse(id);
      setCourses(prev => prev.filter(c => c.id !== id));
      toast.success('Course deleted');
    } catch { toast.error('Failed to delete course'); }
  };

  const StatCard = ({ icon: Icon, label, value, color = 'var(--violet)' }) => (
    <div className="card" style={{ padding: 24, display: 'flex', gap: 16, alignItems: 'center' }}>
      <div style={{ width: 52, height: 52, background: `${color}18`, borderRadius: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
        <Icon size={22} color={color} />
      </div>
      <div>
        <div style={{ fontSize: 28, fontWeight: 800, color: 'var(--ink)', lineHeight: 1 }}>{value ?? '—'}</div>
        <div style={{ fontSize: 13, color: 'var(--ink-faint)', marginTop: 4 }}>{label}</div>
      </div>
    </div>
  );

  return (
    <div style={{ padding: '36px 0 60px' }}>
      <div className="page-container">
        <div style={{ marginBottom: 32 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 8 }}>
            <div style={{ width: 40, height: 40, background: 'var(--violet)', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Shield size={20} color="white" />
            </div>
            <h1 style={{ fontSize: 32 }}>Admin Dashboard</h1>
          </div>
          <p style={{ color: 'var(--ink-faint)', fontSize: 15 }}>Manage your platform</p>
        </div>

        {/* Tabs */}
        <div style={{ display: 'flex', gap: 2, marginBottom: 32, borderBottom: '2px solid var(--border)' }}>
          {TABS.map(t => (
            <button key={t} onClick={() => setTab(t)} style={{
              padding: '10px 22px', border: 'none', background: 'none', fontFamily: 'inherit',
              fontSize: 14, fontWeight: 600, cursor: 'pointer',
              color: tab === t ? 'var(--violet)' : 'var(--ink-faint)',
              borderBottom: `2px solid ${tab === t ? 'var(--violet)' : 'transparent'}`,
              marginBottom: -2, transition: 'all 0.15s'
            }}>{t}</button>
          ))}
        </div>

        {loading ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(200px,1fr))', gap: 16 }}>
            {Array(4).fill(0).map((_, i) => <div key={i} className="skeleton" style={{ height: 100, borderRadius: 'var(--radius)' }} />)}
          </div>
        ) : (
          <>
            {tab === 'Overview' && (
              <div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(220px,1fr))', gap: 16, marginBottom: 32 }}>
                  <StatCard icon={Users} label="Total Users" value={stats?.totalUsers} />
                  <StatCard icon={BookOpen} label="Total Courses" value={stats?.totalCourses} color="var(--emerald)" />
                  <StatCard icon={TrendingUp} label="Published Courses" value={stats?.publishedCourses} color="var(--amber-dark)" />
                  <StatCard icon={UserCheck} label="Instructors" value={stats?.totalInstructors} color="var(--ruby)" />
                </div>

                {/* Recent activity chart placeholder */}
                <div className="card" style={{ padding: 28 }}>
                  <h2 style={{ fontSize: 18, fontFamily: 'sans-serif', fontWeight: 700, marginBottom: 20 }}>Platform Summary</h2>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
                    {[
                      { label: 'Students', value: stats?.totalStudents, total: stats?.totalUsers },
                      { label: 'Instructors', value: stats?.totalInstructors, total: stats?.totalUsers },
                      { label: 'Published', value: stats?.publishedCourses, total: stats?.totalCourses },
                      { label: 'Unpublished', value: (stats?.totalCourses - stats?.publishedCourses), total: stats?.totalCourses },
                    ].map(({ label, value, total }) => {
                      const pct = total > 0 ? Math.round((value / total) * 100) : 0;
                      return (
                        <div key={label}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 6 }}>
                            <span style={{ color: 'var(--ink-muted)', fontWeight: 500 }}>{label}</span>
                            <span style={{ fontWeight: 700 }}>{value ?? 0} <span style={{ color: 'var(--ink-faint)', fontWeight: 400 }}>({pct}%)</span></span>
                          </div>
                          <div style={{ height: 8, background: 'var(--surface-3)', borderRadius: 4, overflow: 'hidden' }}>
                            <div style={{ height: '100%', width: `${pct}%`, background: 'var(--violet)', borderRadius: 4 }} />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {tab === 'Users' && (
              <div className="card" style={{ overflow: 'visible' }}>
                <div style={{ padding: '18px 24px', borderBottom: '1.5px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <h2 style={{ fontSize: 17, fontFamily: 'sans-serif', fontWeight: 700 }}>All Users ({users.length})</h2>
                </div>
                <div style={{ overflowX: 'auto' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                      <tr style={{ background: 'var(--surface-2)' }}>
                        {['User', 'Email', 'Role', 'Status', 'Joined', 'Actions'].map(h => (
                          <th key={h} style={{ padding: '12px 18px', textAlign: 'left', fontSize: 12, fontWeight: 700, color: 'var(--ink-faint)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {users.map((u, i) => (
                        <tr key={u.id} style={{ borderTop: '1px solid var(--border)', transition: 'background 0.1s' }}
                          onMouseEnter={e => e.currentTarget.style.background = 'var(--surface-2)'}
                          onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                          <td style={{ padding: '12px 18px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                              <div style={{ width: 34, height: 34, borderRadius: '50%', background: 'var(--violet)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                                <span style={{ fontSize: 12, fontWeight: 700, color: 'white' }}>{u.firstName?.[0]}{u.lastName?.[0]}</span>
                              </div>
                              <span style={{ fontSize: 14, fontWeight: 600 }}>{u.firstName} {u.lastName}</span>
                            </div>
                          </td>
                          <td style={{ padding: '12px 18px', fontSize: 13, color: 'var(--ink-muted)' }}>{u.email}</td>
                          <td style={{ padding: '12px 18px' }}>
                            <select value={u.role} onChange={e => handleRoleChange(u.id, e.target.value)}
                              style={{ padding: '5px 10px', fontSize: 12, width: 'auto', borderRadius: 6, border: '1.5px solid var(--border)' }}>
                              {['STUDENT', 'INSTRUCTOR', 'ADMIN'].map(r => <option key={r} value={r}>{r}</option>)}
                            </select>
                          </td>
                          <td style={{ padding: '12px 18px' }}>
                            <span className={`badge ${u.enabled ? 'badge-emerald' : 'badge-ruby'}`}>{u.enabled ? 'Active' : 'Disabled'}</span>
                          </td>
                          <td style={{ padding: '12px 18px', fontSize: 13, color: 'var(--ink-faint)' }}>
                            {u.createdAt ? new Date(u.createdAt).toLocaleDateString() : '—'}
                          </td>
                          <td style={{ padding: '12px 18px' }}>
                            <button onClick={() => handleToggleUser(u.id)}
                              style={{ background: 'none', border: 'none', cursor: 'pointer', color: u.enabled ? 'var(--ruby)' : 'var(--emerald)', display: 'flex', alignItems: 'center', gap: 4, fontSize: 13 }}>
                              {u.enabled ? <ToggleRight size={18} /> : <ToggleLeft size={18} />}
                              {u.enabled ? 'Disable' : 'Enable'}
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {users.length === 0 && (
                    <div style={{ textAlign: 'center', padding: '48px', color: 'var(--ink-faint)' }}>No users found</div>
                  )}
                </div>
              </div>
            )}

            {tab === 'Courses' && (
              <div className="card">
                <div style={{ padding: '18px 24px', borderBottom: '1.5px solid var(--border)' }}>
                  <h2 style={{ fontSize: 17, fontFamily: 'sans-serif', fontWeight: 700 }}>All Courses ({courses.length})</h2>
                </div>
                <div style={{ overflowX: 'auto' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                      <tr style={{ background: 'var(--surface-2)' }}>
                        {['Course', 'Category', 'Instructor', 'Students', 'Status', 'Actions'].map(h => (
                          <th key={h} style={{ padding: '12px 18px', textAlign: 'left', fontSize: 12, fontWeight: 700, color: 'var(--ink-faint)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {courses.map(c => (
                        <tr key={c.id} style={{ borderTop: '1px solid var(--border)' }}
                          onMouseEnter={e => e.currentTarget.style.background = 'var(--surface-2)'}
                          onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                          <td style={{ padding: '12px 18px', maxWidth: 240 }}>
                            <span style={{ fontSize: 14, fontWeight: 600, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{c.title}</span>
                          </td>
                          <td style={{ padding: '12px 18px', fontSize: 13, color: 'var(--ink-faint)' }}>{c.category || '—'}</td>
                          <td style={{ padding: '12px 18px', fontSize: 13 }}>{c.instructor ? `${c.instructor.firstName} ${c.instructor.lastName}` : '—'}</td>
                          <td style={{ padding: '12px 18px', fontSize: 13 }}>{c.totalEnrollments || 0}</td>
                          <td style={{ padding: '12px 18px' }}>
                            <span className={`badge ${c.published ? 'badge-emerald' : 'badge-amber'}`}>{c.published ? 'Published' : 'Draft'}</span>
                          </td>
                          <td style={{ padding: '12px 18px' }}>
                            <button onClick={() => handleDeleteCourse(c.id)} className="btn btn-danger" style={{ padding: '5px 12px', fontSize: 12 }}>
                              <Trash2 size={13} /> Delete
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {courses.length === 0 && (
                    <div style={{ textAlign: 'center', padding: '48px', color: 'var(--ink-faint)' }}>No courses yet</div>
                  )}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
