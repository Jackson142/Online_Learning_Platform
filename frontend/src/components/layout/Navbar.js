import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { BookOpen, ChevronDown, LogOut, User, LayoutDashboard, GraduationCap, Menu, X, Layers } from 'lucide-react';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [dropOpen, setDropOpen] = useState(false);
  const dropRef = useRef();

  useEffect(() => {
    const handler = (e) => { if (dropRef.current && !dropRef.current.contains(e.target)) setDropOpen(false); };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const isActive = (path) => location.pathname === path;

  const handleLogout = () => { logout(); navigate('/'); setDropOpen(false); };

  const navLink = (to, label) => (
    <Link to={to} style={{
      fontSize: 14, fontWeight: 500, color: isActive(to) ? 'var(--violet)' : 'var(--ink-muted)',
      padding: '6px 12px', borderRadius: 8,
      background: isActive(to) ? 'var(--violet-pale)' : 'transparent',
      transition: 'all 0.15s'
    }}>{label}</Link>
  );

  return (
    <nav style={{
      position: 'fixed', top: 0, left: 0, right: 0, height: 70, zIndex: 1000,
      background: 'rgba(255,255,255,0.92)', backdropFilter: 'blur(12px)',
      borderBottom: '1.5px solid var(--border)', display: 'flex', alignItems: 'center'
    }}>
      <div className="page-container" style={{ display: 'flex', alignItems: 'center', gap: 32, width: '100%' }}>
        {/* Logo */}
        <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: 10, textDecoration: 'none' }}>
          <div style={{
            width: 36, height: 36, background: 'var(--violet)', borderRadius: 10,
            display: 'flex', alignItems: 'center', justifyContent: 'center'
          }}>
            <BookOpen size={20} color="white" />
          </div>
          <span style={{ fontSize: 20, fontWeight: 700, fontFamily: 'Fraunces,serif', color: 'var(--ink)' }}>
            Learn<span style={{ color: 'var(--violet)' }}>Flow</span>
          </span>
        </Link>

        {/* Desktop Nav */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 4, flex: 1 }}
             className="desktop-nav">
          {navLink('/', 'Home')}
          {navLink('/courses', 'Courses')}
          {user && navLink('/my-courses', 'My Learning')}
          {user?.role === 'ADMIN' && navLink('/admin', 'Admin')}
          {(user?.role === 'INSTRUCTOR' || user?.role === 'ADMIN') && navLink('/instructor', 'Instructor')}
        </div>

        {/* Right */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginLeft: 'auto' }}>
          {user ? (
            <div ref={dropRef} style={{ position: 'relative' }}>
              <button onClick={() => setDropOpen(!dropOpen)} style={{
                display: 'flex', alignItems: 'center', gap: 8, padding: '6px 12px 6px 6px',
                borderRadius: 100, border: '1.5px solid var(--border)', background: 'var(--surface)',
                cursor: 'pointer', transition: 'border-color 0.15s'
              }}>
                <div style={{
                  width: 32, height: 32, borderRadius: '50%', overflow: 'hidden',
                  background: 'var(--violet)', display: 'flex', alignItems: 'center', justifyContent: 'center'
                }}>
                  {user.profilePicture
                    ? <img src={`http://localhost:8080${user.profilePicture}`} alt="avatar" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    : <span style={{ color: 'white', fontSize: 13, fontWeight: 700 }}>
                        {user.firstName?.[0]}{user.lastName?.[0]}
                      </span>
                  }
                </div>
                <span style={{ fontSize: 14, fontWeight: 600, color: 'var(--ink)' }}>{user.firstName}</span>
                <ChevronDown size={14} color="var(--ink-faint)" style={{ transform: dropOpen ? 'rotate(180deg)' : 'none', transition: '0.2s' }} />
              </button>

              {dropOpen && (
                <div style={{
                  position: 'absolute', right: 0, top: 'calc(100% + 8px)', minWidth: 200,
                  background: 'var(--surface)', borderRadius: 'var(--radius)', border: '1.5px solid var(--border)',
                  boxShadow: 'var(--shadow-lg)', padding: 8, zIndex: 100
                }}>
                  <div style={{ padding: '8px 12px', marginBottom: 4 }}>
                    <div style={{ fontSize: 13, fontWeight: 600 }}>{user.firstName} {user.lastName}</div>
                    <div style={{ fontSize: 12, color: 'var(--ink-faint)' }}>{user.email}</div>
                    <span className="badge badge-violet" style={{ marginTop: 4, fontSize: 11 }}>{user.role}</span>
                  </div>
                  <div style={{ height: 1, background: 'var(--border)', margin: '4px 0' }} />
                  {[
                    { to: '/profile', icon: User, label: 'My Profile' },
                    { to: '/my-courses', icon: GraduationCap, label: 'My Learning' },
                    ...(user.role === 'INSTRUCTOR' || user.role === 'ADMIN' ? [{ to: '/instructor', icon: Layers, label: 'Instructor Studio' }] : []),
                    ...(user.role === 'ADMIN' ? [{ to: '/admin', icon: LayoutDashboard, label: 'Admin Dashboard' }] : []),
                  ].map(({ to, icon: Icon, label }) => (
                    <Link key={to} to={to} onClick={() => setDropOpen(false)} style={{
                      display: 'flex', alignItems: 'center', gap: 10, padding: '9px 12px',
                      borderRadius: 8, fontSize: 14, color: 'var(--ink-muted)', transition: 'background 0.15s'
                    }}
                    onMouseEnter={e => e.currentTarget.style.background = 'var(--surface-2)'}
                    onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                      <Icon size={15} /> {label}
                    </Link>
                  ))}
                  <div style={{ height: 1, background: 'var(--border)', margin: '4px 0' }} />
                  <button onClick={handleLogout} style={{
                    display: 'flex', alignItems: 'center', gap: 10, padding: '9px 12px', width: '100%',
                    borderRadius: 8, fontSize: 14, color: 'var(--ruby)', cursor: 'pointer', border: 'none', background: 'none',
                    fontFamily: 'inherit'
                  }}
                  onMouseEnter={e => e.currentTarget.style.background = '#fff0f0'}
                  onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                    <LogOut size={15} /> Sign Out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <>
              <Link to="/login" className="btn btn-ghost" style={{ padding: '8px 18px' }}>Sign In</Link>
              <Link to="/register" className="btn btn-primary" style={{ padding: '8px 18px' }}>Get Started</Link>
            </>
          )}

          {/* Mobile menu */}
          <button onClick={() => setMenuOpen(!menuOpen)} style={{ display: 'none' }} className="mobile-menu-btn">
            {menuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      <style>{`
        @media (max-width: 768px) {
          .desktop-nav { display: none !important; }
          .mobile-menu-btn { display: flex !important; }
        }
      `}</style>
    </nav>
  );
}
