import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getCourses, getCategories } from '../services/api';
import CourseCard from '../components/course/CourseCard';
import { useAuth } from '../context/AuthContext';
import { ArrowRight, BookOpen, Users, Award, Zap, Star, TrendingUp, Globe } from 'lucide-react';

const CATEGORY_ICONS = { 'Web Development': '🌐', 'Data Science': '📊', 'Design': '🎨', 'Business': '💼', 'Marketing': '📣', 'Photography': '📷', 'Music': '🎵', 'Health': '🏃' };

export default function HomePage() {
  const { user } = useAuth();
  const [featuredCourses, setFeaturedCourses] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([getCourses({ size: 6, sort: 'popular' }), getCategories()])
      .then(([coursesRes, catRes]) => {
        setFeaturedCourses(coursesRes.data.content || []);
        setCategories(catRes.data || []);
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      {/* Hero */}
      <section style={{
        background: 'linear-gradient(135deg, #0f0e17 0%, #2d2b3f 60%, #1a1730 100%)',
        padding: '80px 0 100px', position: 'relative', overflow: 'hidden'
      }}>
        {/* Orbs */}
        <div style={{ position: 'absolute', top: -80, right: -80, width: 400, height: 400, background: 'radial-gradient(circle, rgba(108,92,231,0.35) 0%, transparent 70%)', borderRadius: '50%' }} />
        <div style={{ position: 'absolute', bottom: -60, left: -60, width: 300, height: 300, background: 'radial-gradient(circle, rgba(162,155,254,0.2) 0%, transparent 70%)', borderRadius: '50%' }} />

        <div className="page-container" style={{ position: 'relative' }}>
          <div style={{ maxWidth: 700 }}>
            <div className="badge badge-violet" style={{ marginBottom: 24 }}>
              <Zap size={12} /> #1 Online Learning Platform
            </div>
            <h1 style={{ fontSize: 'clamp(40px,6vw,72px)', color: 'white', marginBottom: 20, lineHeight: 1.1 }}>
              Learn Without<br />
              <span style={{ color: 'var(--violet-light)', fontStyle: 'italic' }}>Limits</span>
            </h1>
            <p style={{ fontSize: 18, color: 'rgba(255,255,255,0.72)', marginBottom: 36, maxWidth: 540, lineHeight: 1.7 }}>
              Join thousands of learners mastering in-demand skills with expert-led courses. Build the future you want.
            </p>
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
              <Link to="/courses" className="btn btn-primary" style={{ padding: '14px 28px', fontSize: 15 }}>
                Explore Courses <ArrowRight size={16} />
              </Link>
              {!user && (
                <Link to="/register" className="btn" style={{ padding: '14px 28px', fontSize: 15, background: 'rgba(255,255,255,0.1)', color: 'white', backdropFilter: 'blur(8px)', border: '1.5px solid rgba(255,255,255,0.2)' }}>
                  Start Free Today
                </Link>
              )}
            </div>

            {/* Stats */}
            <div style={{ display: 'flex', gap: 40, marginTop: 56, flexWrap: 'wrap' }}>
              {[{ icon: Users, val: '50K+', label: 'Learners' }, { icon: BookOpen, val: '200+', label: 'Courses' }, { icon: Award, val: '4.9★', label: 'Rating' }].map(({ icon: Icon, val, label }) => (
                <div key={label} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div style={{ width: 40, height: 40, background: 'rgba(108,92,231,0.25)', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Icon size={18} color="var(--violet-light)" />
                  </div>
                  <div>
                    <div style={{ fontSize: 20, fontWeight: 800, color: 'white' }}>{val}</div>
                    <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.5)' }}>{label}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Categories */}
      {categories.length > 0 && (
        <section style={{ padding: '64px 0', background: 'var(--surface-2)' }}>
          <div className="page-container">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 32 }}>
              <div>
                <h2 style={{ fontSize: 32, marginBottom: 6 }}>Browse by Category</h2>
                <p style={{ color: 'var(--ink-faint)', fontSize: 15 }}>Find the perfect course in your area of interest</p>
              </div>
              <Link to="/courses" className="btn btn-ghost">View All <ArrowRight size={14} /></Link>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: 12 }}>
              {categories.slice(0, 8).map(cat => (
                <Link key={cat} to={`/courses?category=${encodeURIComponent(cat)}`}
                  style={{ textDecoration: 'none' }}>
                  <div style={{
                    background: 'white', borderRadius: 'var(--radius)', border: '1.5px solid var(--border)',
                    padding: '20px 16px', textAlign: 'center', cursor: 'pointer',
                    transition: 'all 0.2s', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8
                  }}
                  onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--violet)'; e.currentTarget.style.background = 'var(--violet-pale)'; }}
                  onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.background = 'white'; }}>
                    <span style={{ fontSize: 28 }}>{CATEGORY_ICONS[cat] || '📚'}</span>
                    <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--ink)' }}>{cat}</span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Featured Courses */}
      <section style={{ padding: '64px 0' }}>
        <div className="page-container">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 32 }}>
            <div>
              <h2 style={{ fontSize: 32, marginBottom: 6 }}>Featured Courses</h2>
              <p style={{ color: 'var(--ink-faint)', fontSize: 15 }}>Hand-picked by our experts</p>
            </div>
            <Link to="/courses" className="btn btn-ghost">All Courses <ArrowRight size={14} /></Link>
          </div>

          {loading ? (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 20 }}>
              {Array(6).fill(0).map((_, i) => (
                <div key={i} className="skeleton" style={{ height: 340, borderRadius: 'var(--radius)' }} />
              ))}
            </div>
          ) : featuredCourses.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '60px 0', color: 'var(--ink-faint)' }}>
              <BookOpen size={48} style={{ opacity: 0.3, marginBottom: 12 }} />
              <p>No courses yet. Check back soon!</p>
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 20 }}>
              {featuredCourses.map(course => <CourseCard key={course.id} course={course} />)}
            </div>
          )}
        </div>
      </section>

      {/* Why LearnFlow */}
      <section style={{ padding: '64px 0', background: 'linear-gradient(135deg, var(--violet) 0%, #5a4bd4 100%)' }}>
        <div className="page-container">
          <h2 style={{ fontSize: 36, color: 'white', textAlign: 'center', marginBottom: 12 }}>Why LearnFlow?</h2>
          <p style={{ color: 'rgba(255,255,255,0.75)', textAlign: 'center', marginBottom: 48, fontSize: 16 }}>Everything you need to succeed in one place</p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 24 }}>
            {[
              { icon: TrendingUp, title: 'Expert Instructors', desc: 'Learn from industry professionals with real-world experience' },
              { icon: Globe, title: 'Learn Anywhere', desc: 'Access courses on any device, at your own pace' },
              { icon: Award, title: 'Certificates', desc: 'Earn recognized certificates to boost your career' },
              { icon: Star, title: 'Quality Content', desc: 'Every course is reviewed and rated by our community' },
            ].map(({ icon: Icon, title, desc }) => (
              <div key={title} style={{
                background: 'rgba(255,255,255,0.1)', backdropFilter: 'blur(10px)',
                borderRadius: 'var(--radius)', padding: 28, border: '1px solid rgba(255,255,255,0.15)'
              }}>
                <div style={{ width: 44, height: 44, background: 'rgba(255,255,255,0.2)', borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 16 }}>
                  <Icon size={22} color="white" />
                </div>
                <h3 style={{ fontSize: 17, fontWeight: 700, color: 'white', marginBottom: 8, fontFamily: 'Plus Jakarta Sans' }}>{title}</h3>
                <p style={{ fontSize: 14, color: 'rgba(255,255,255,0.72)', lineHeight: 1.6 }}>{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      {!user && (
        <section style={{ padding: '80px 0', textAlign: 'center' }}>
          <div className="page-container">
            <h2 style={{ fontSize: 40, marginBottom: 16 }}>Ready to Start Learning?</h2>
            <p style={{ fontSize: 17, color: 'var(--ink-faint)', marginBottom: 32 }}>Join over 50,000 learners and start your journey today.</p>
            <Link to="/register" className="btn btn-primary" style={{ padding: '15px 36px', fontSize: 16 }}>
              Create Free Account <ArrowRight size={17} />
            </Link>
          </div>
        </section>
      )}

      {/* Footer */}
      <footer style={{ background: 'var(--ink)', padding: '40px 0', textAlign: 'center' }}>
        <div className="page-container">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, marginBottom: 12 }}>
            <div style={{ width: 32, height: 32, background: 'var(--violet)', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <BookOpen size={18} color="white" />
            </div>
            <span style={{ fontSize: 18, fontWeight: 700, fontFamily: 'Fraunces', color: 'white' }}>LearnFlow</span>
          </div>
          <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: 13 }}>© 2024 LearnFlow. Built for curious minds.</p>
        </div>
      </footer>
    </div>
  );
}
