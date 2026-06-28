import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { getCourse, enrollCourse } from '../services/api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import StarRating from '../components/common/StarRating';
import { Clock, Users, BarChart2, Globe, CheckCircle, PlayCircle, Lock, BookOpen, ArrowLeft } from 'lucide-react';

export default function CourseDetailPage() {
  const { id } = useParams();
  const { user } = useNavigate() && { user: null };
  const { user: authUser } = useAuth();
  const navigate = useNavigate();
  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [enrolling, setEnrolling] = useState(false);

  useEffect(() => {
    getCourse(id).then(r => setCourse(r.data)).finally(() => setLoading(false));
  }, [id]);

  const handleEnroll = async () => {
    if (!authUser) { navigate('/login'); return; }
    setEnrolling(true);
    try {
      await enrollCourse(id);
      toast.success('Enrolled successfully!');
      navigate(`/learn/${id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Enrollment failed');
    } finally {
      setEnrolling(false);
    }
  };

  if (loading) return (
    <div style={{ padding: '40px 0' }} className="page-container">
      {Array(4).fill(0).map((_, i) => <div key={i} className="skeleton" style={{ height: i === 0 ? 300 : 60, borderRadius: 12, marginBottom: 16 }} />)}
    </div>
  );

  if (!course) return <div style={{ textAlign: 'center', padding: 80, color: 'var(--ink-faint)' }}>Course not found.</div>;

  const thumbnail = course.thumbnail
    ? (course.thumbnail.startsWith('http') ? course.thumbnail : `http://localhost:8080${course.thumbnail}`)
    : 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=800&h=450&fit=crop';

  return (
    <div>
      {/* Hero banner */}
      <div style={{ background: 'linear-gradient(135deg, #0f0e17 0%, #2d2b3f 100%)', padding: '40px 0' }}>
        <div className="page-container">
          <Link to="/courses" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: 'rgba(255,255,255,0.6)', fontSize: 14, marginBottom: 24, textDecoration: 'none' }}>
            <ArrowLeft size={15} /> Back to Courses
          </Link>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: 32, alignItems: 'start' }}>
            <div>
              {course.category && (
                <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--violet-light)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                  {course.category}
                </span>
              )}
              <h1 style={{ fontSize: 'clamp(26px,4vw,42px)', color: 'white', margin: '10px 0 14px', lineHeight: 1.2 }}>{course.title}</h1>
              <p style={{ color: 'rgba(255,255,255,0.72)', fontSize: 16, marginBottom: 20, maxWidth: 600 }}>{course.shortDescription || course.description?.slice(0, 160)}</p>
              <div style={{ display: 'flex', gap: 20, flexWrap: 'wrap', alignItems: 'center', marginBottom: 16 }}>
                <StarRating rating={course.rating} size={16} />
                <span style={{ color: 'rgba(255,255,255,0.6)', fontSize: 14, display: 'flex', gap: 5, alignItems: 'center' }}>
                  <Users size={14} /> {course.totalEnrollments?.toLocaleString() || 0} students
                </span>
                {course.level && <span style={{ color: 'rgba(255,255,255,0.6)', fontSize: 14, display: 'flex', gap: 5, alignItems: 'center' }}>
                  <BarChart2 size={14} /> {course.level}
                </span>}
                {course.durationHours && <span style={{ color: 'rgba(255,255,255,0.6)', fontSize: 14, display: 'flex', gap: 5, alignItems: 'center' }}>
                  <Clock size={14} /> {course.durationHours}h total
                </span>}
                {course.language && <span style={{ color: 'rgba(255,255,255,0.6)', fontSize: 14, display: 'flex', gap: 5, alignItems: 'center' }}>
                  <Globe size={14} /> {course.language}
                </span>}
              </div>
              {course.instructor && (
                <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: 14 }}>
                  Created by <strong style={{ color: 'var(--violet-light)' }}>{course.instructor.firstName} {course.instructor.lastName}</strong>
                </p>
              )}
            </div>

            {/* Enroll card */}
            <div style={{ minWidth: 280, background: 'white', borderRadius: 'var(--radius)', overflow: 'hidden', boxShadow: 'var(--shadow-lg)' }}>
              <img src={thumbnail} alt={course.title} style={{ width: '100%', height: 160, objectFit: 'cover' }}
                onError={e => { e.target.src = 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=400&h=225&fit=crop'; }} />
              <div style={{ padding: 20 }}>
                <div style={{ fontSize: 28, fontWeight: 800, color: course.isFree ? 'var(--emerald)' : 'var(--ink)', marginBottom: 16 }}>
                  {course.isFree ? 'Free' : course.price ? `$${course.price}` : 'Free'}
                </div>
                {course.enrolled ? (
                  <button onClick={() => navigate(`/learn/${id}`)} className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', padding: 13 }}>
                    Continue Learning <PlayCircle size={16} />
                  </button>
                ) : (
                  <button onClick={handleEnroll} className="btn btn-primary" disabled={enrolling}
                    style={{ width: '100%', justifyContent: 'center', padding: 13 }}>
                    {enrolling ? 'Enrolling...' : authUser ? 'Enroll Now' : 'Sign In to Enroll'}
                  </button>
                )}
                <p style={{ fontSize: 12, color: 'var(--ink-faint)', textAlign: 'center', marginTop: 10 }}>30-day money-back guarantee</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Body */}
      <div className="page-container" style={{ padding: '40px 24px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 40 }}>
          <div>
            {/* What you'll learn */}
            {course.whatYouLearn && (
              <div style={{ marginBottom: 36, padding: 24, background: 'var(--violet-pale)', borderRadius: 'var(--radius)', border: '1.5px solid var(--border)' }}>
                <h2 style={{ fontSize: 22, marginBottom: 16 }}>What you'll learn</h2>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                  {course.whatYouLearn.split('\n').filter(Boolean).map((item, i) => (
                    <div key={i} style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                      <CheckCircle size={16} color="var(--emerald)" style={{ flexShrink: 0, marginTop: 2 }} />
                      <span style={{ fontSize: 14, color: 'var(--ink-muted)' }}>{item.trim()}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Description */}
            <div style={{ marginBottom: 36 }}>
              <h2 style={{ fontSize: 22, marginBottom: 14 }}>About this course</h2>
              <p style={{ fontSize: 15, color: 'var(--ink-muted)', lineHeight: 1.8, whiteSpace: 'pre-line' }}>{course.description}</p>
            </div>

            {/* Requirements */}
            {course.requirements && (
              <div style={{ marginBottom: 36 }}>
                <h2 style={{ fontSize: 22, marginBottom: 14 }}>Requirements</h2>
                {course.requirements.split('\n').filter(Boolean).map((req, i) => (
                  <div key={i} style={{ display: 'flex', gap: 10, marginBottom: 8, fontSize: 14, color: 'var(--ink-muted)' }}>
                    <span style={{ color: 'var(--violet)', fontWeight: 700 }}>•</span> {req.trim()}
                  </div>
                ))}
              </div>
            )}

            {/* Curriculum */}
            {course.lessons && course.lessons.length > 0 && (
              <div>
                <h2 style={{ fontSize: 22, marginBottom: 16 }}>Course Curriculum</h2>
                <p style={{ fontSize: 14, color: 'var(--ink-faint)', marginBottom: 16 }}>{course.lessons.length} lessons</p>
                <div style={{ border: '1.5px solid var(--border)', borderRadius: 'var(--radius)', overflow: 'hidden' }}>
                  {course.lessons.sort((a, b) => (a.orderIndex || 0) - (b.orderIndex || 0)).map((lesson, i) => (
                    <div key={lesson.id} style={{
                      display: 'flex', alignItems: 'center', gap: 12, padding: '14px 18px',
                      borderBottom: i < course.lessons.length - 1 ? '1px solid var(--border)' : 'none',
                      background: i % 2 === 0 ? 'white' : 'var(--surface-2)'
                    }}>
                      {lesson.isFreePreview
                        ? <PlayCircle size={16} color="var(--violet)" />
                        : <Lock size={14} color="var(--ink-faint)" />}
                      <span style={{ flex: 1, fontSize: 14, color: 'var(--ink-muted)' }}>{lesson.title}</span>
                      {lesson.isFreePreview && <span className="badge badge-emerald" style={{ fontSize: 11 }}>Preview</span>}
                      {lesson.durationMinutes && <span style={{ fontSize: 12, color: 'var(--ink-faint)' }}>{lesson.durationMinutes}m</span>}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Instructor */}
          {course.instructor && (
            <div>
              <h2 style={{ fontSize: 22, marginBottom: 16 }}>Instructor</h2>
              <div className="card" style={{ padding: 20 }}>
                <div style={{ display: 'flex', gap: 14, alignItems: 'center', marginBottom: 14 }}>
                  <div style={{ width: 52, height: 52, borderRadius: '50%', background: 'var(--violet)', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', flexShrink: 0 }}>
                    {course.instructor.profilePicture
                      ? <img src={`http://localhost:8080${course.instructor.profilePicture}`} alt="instructor" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                      : <span style={{ color: 'white', fontWeight: 700, fontSize: 16 }}>
                          {course.instructor.firstName?.[0]}{course.instructor.lastName?.[0]}
                        </span>
                    }
                  </div>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 15 }}>{course.instructor.firstName} {course.instructor.lastName}</div>
                    <div style={{ fontSize: 12, color: 'var(--ink-faint)' }}>Instructor</div>
                  </div>
                </div>
                {course.instructor.bio && <p style={{ fontSize: 14, color: 'var(--ink-muted)', lineHeight: 1.7 }}>{course.instructor.bio}</p>}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
