import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getMyCourses } from '../services/api';
import { PlayCircle, BookOpen, Clock, CheckCircle } from 'lucide-react';

export default function MyCoursesPage() {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    getMyCourses().then(r => setCourses(r.data || [])).finally(() => setLoading(false));
  }, []);

  const getProgress = (course) => {
    if (!course.lessons || course.lessons.length === 0) return 0;
    const done = course.lessons.filter(l => l.completed).length;
    return Math.round((done / course.lessons.length) * 100);
  };

  return (
    <div style={{ padding: '36px 0 60px' }}>
      <div className="page-container">
        <div style={{ marginBottom: 32 }}>
          <h1 style={{ fontSize: 36, marginBottom: 8 }}>My Learning</h1>
          <p style={{ color: 'var(--ink-faint)', fontSize: 15 }}>{courses.length} course{courses.length !== 1 ? 's' : ''} enrolled</p>
        </div>

        {loading ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px,1fr))', gap: 20 }}>
            {Array(4).fill(0).map((_, i) => <div key={i} className="skeleton" style={{ height: 280, borderRadius: 'var(--radius)' }} />)}
          </div>
        ) : courses.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '80px 0' }}>
            <BookOpen size={60} style={{ opacity: 0.15, marginBottom: 20 }} />
            <h2 style={{ color: 'var(--ink-muted)', marginBottom: 12 }}>No courses yet</h2>
            <p style={{ color: 'var(--ink-faint)', marginBottom: 28 }}>Start your learning journey today</p>
            <Link to="/courses" className="btn btn-primary" style={{ padding: '12px 28px' }}>Browse Courses</Link>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px,1fr))', gap: 20 }}>
            {courses.map(course => {
              const progress = getProgress(course);
              const thumbnail = course.thumbnail
                ? (course.thumbnail.startsWith('http') ? course.thumbnail : `http://localhost:8080${course.thumbnail}`)
                : 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=400&h=225&fit=crop';

              return (
                <div key={course.id} className="card" style={{ display: 'flex', flexDirection: 'column' }}>
                  <div style={{ position: 'relative', paddingTop: '52%', overflow: 'hidden', background: 'var(--surface-3)' }}>
                    <img src={thumbnail} alt={course.title}
                      style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }}
                      onError={e => { e.target.src = 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=400&h=225&fit=crop'; }} />
                    {progress === 100 && (
                      <div style={{ position: 'absolute', inset: 0, background: 'rgba(0,184,148,0.85)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 8 }}>
                        <CheckCircle size={36} color="white" />
                        <span style={{ color: 'white', fontWeight: 700, fontSize: 15 }}>Completed!</span>
                      </div>
                    )}
                  </div>

                  <div style={{ padding: 18, flex: 1, display: 'flex', flexDirection: 'column', gap: 10 }}>
                    {course.category && (
                      <span style={{ fontSize: 11, fontWeight: 700, color: 'var(--violet)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>{course.category}</span>
                    )}
                    <h3 style={{ fontSize: 15, fontWeight: 700, lineHeight: 1.35, color: 'var(--ink)', fontFamily: 'sans-serif' }}>{course.title}</h3>
                    {course.instructor && (
                      <p style={{ fontSize: 12, color: 'var(--ink-faint)' }}>
                        by {course.instructor.firstName} {course.instructor.lastName}
                      </p>
                    )}

                    {/* Progress */}
                    <div style={{ marginTop: 4 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: 'var(--ink-faint)', marginBottom: 6 }}>
                        <span>{course.lessons?.filter(l => l.completed).length || 0}/{course.lessons?.length || 0} lessons</span>
                        <span style={{ fontWeight: 600, color: progress === 100 ? 'var(--emerald)' : 'var(--ink-muted)' }}>{progress}%</span>
                      </div>
                      <div style={{ height: 5, background: 'var(--surface-3)', borderRadius: 3, overflow: 'hidden' }}>
                        <div style={{
                          height: '100%', width: `${progress}%`, borderRadius: 3, transition: 'width 0.5s',
                          background: progress === 100 ? 'var(--emerald)' : 'var(--violet)'
                        }} />
                      </div>
                    </div>

                    <button onClick={() => navigate(`/learn/${course.id}`)} className="btn btn-primary"
                      style={{ width: '100%', justifyContent: 'center', marginTop: 'auto', padding: '10px' }}>
                      <PlayCircle size={15} />
                      {progress === 0 ? 'Start Learning' : progress === 100 ? 'Review Course' : 'Continue'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
