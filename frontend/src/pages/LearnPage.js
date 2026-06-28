import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { getCourse, markLessonComplete } from '../services/api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { CheckCircle, Circle, PlayCircle, FileText, ArrowLeft, ChevronLeft, ChevronRight, BookOpen, Menu, X } from 'lucide-react';

export default function LearnPage() {
  const { courseId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [course, setCourse] = useState(null);
  const [lessons, setLessons] = useState([]);
  const [currentLesson, setCurrentLesson] = useState(null);
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [completing, setCompleting] = useState(false);

  useEffect(() => {
    getCourse(courseId).then(r => {
      setCourse(r.data);
      const sorted = (r.data.lessons || []).sort((a, b) => (a.orderIndex || 0) - (b.orderIndex || 0));
      setLessons(sorted);
      if (sorted.length > 0) {
        const firstIncomplete = sorted.find(l => !l.completed) || sorted[0];
        setCurrentLesson(firstIncomplete);
      }
    }).catch(() => navigate('/my-courses'))
      .finally(() => setLoading(false));
  }, [courseId]);

  const completedCount = lessons.filter(l => l.completed).length;
  const progress = lessons.length > 0 ? Math.round((completedCount / lessons.length) * 100) : 0;

  const handleComplete = async () => {
    if (!currentLesson || completing) return;
    setCompleting(true);
    try {
      await markLessonComplete(currentLesson.id);
      setLessons(prev => prev.map(l => l.id === currentLesson.id ? { ...l, completed: true } : l));
      setCurrentLesson(prev => ({ ...prev, completed: true }));
      toast.success('Lesson completed! 🎉');
      // Auto-advance
      const idx = lessons.findIndex(l => l.id === currentLesson.id);
      if (idx < lessons.length - 1) {
        setTimeout(() => setCurrentLesson(lessons[idx + 1]), 800);
      }
    } catch (err) {
      toast.error('Failed to mark complete');
    } finally {
      setCompleting(false);
    }
  };

  const goLesson = (dir) => {
    const idx = lessons.findIndex(l => l.id === currentLesson?.id);
    const next = lessons[idx + dir];
    if (next) setCurrentLesson(next);
  };

  if (loading) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh', flexDirection: 'column', gap: 16 }}>
      <BookOpen size={40} color="var(--violet)" style={{ opacity: 0.4 }} />
      <p style={{ color: 'var(--ink-faint)' }}>Loading course…</p>
    </div>
  );

  const currentIdx = lessons.findIndex(l => l.id === currentLesson?.id);

  return (
    <div style={{ display: 'flex', height: 'calc(100vh - 70px)', overflow: 'hidden' }}>
      {/* Sidebar */}
      <div style={{
        width: sidebarOpen ? 320 : 0, minWidth: sidebarOpen ? 320 : 0,
        background: 'var(--ink)', color: 'white', overflow: 'hidden',
        transition: 'all 0.3s ease', display: 'flex', flexDirection: 'column',
        borderRight: '1px solid rgba(255,255,255,0.08)'
      }}>
        <div style={{ padding: '16px 20px', borderBottom: '1px solid rgba(255,255,255,0.08)', flexShrink: 0 }}>
          <Link to="/my-courses" style={{ display: 'flex', gap: 8, alignItems: 'center', color: 'rgba(255,255,255,0.6)', fontSize: 13, marginBottom: 12, textDecoration: 'none' }}>
            <ArrowLeft size={14} /> Back to My Courses
          </Link>
          <h3 style={{ fontSize: 15, fontWeight: 700, lineHeight: 1.3, marginBottom: 12, color: 'white' }}>{course?.title}</h3>
          {/* Progress bar */}
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: 'rgba(255,255,255,0.5)', marginBottom: 6 }}>
              <span>{completedCount}/{lessons.length} completed</span>
              <span>{progress}%</span>
            </div>
            <div style={{ height: 4, background: 'rgba(255,255,255,0.12)', borderRadius: 2, overflow: 'hidden' }}>
              <div style={{ height: '100%', width: `${progress}%`, background: 'var(--emerald)', borderRadius: 2, transition: 'width 0.5s ease' }} />
            </div>
          </div>
        </div>

        <div style={{ flex: 1, overflowY: 'auto', padding: '8px 0' }}>
          {lessons.map((lesson, i) => {
            const isActive = currentLesson?.id === lesson.id;
            return (
              <button key={lesson.id} onClick={() => setCurrentLesson(lesson)} style={{
                width: '100%', textAlign: 'left', padding: '12px 20px', background: isActive ? 'rgba(108,92,231,0.3)' : 'transparent',
                border: 'none', borderLeft: `3px solid ${isActive ? 'var(--violet)' : 'transparent'}`,
                cursor: 'pointer', display: 'flex', gap: 12, alignItems: 'flex-start', transition: 'all 0.15s'
              }}
              onMouseEnter={e => { if (!isActive) e.currentTarget.style.background = 'rgba(255,255,255,0.05)'; }}
              onMouseLeave={e => { if (!isActive) e.currentTarget.style.background = 'transparent'; }}>
                <div style={{ flexShrink: 0, marginTop: 2 }}>
                  {lesson.completed
                    ? <CheckCircle size={16} color="var(--emerald)" />
                    : isActive
                    ? <PlayCircle size={16} color="var(--violet-light)" />
                    : <Circle size={16} color="rgba(255,255,255,0.3)" />
                  }
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p style={{ fontSize: 13, fontWeight: isActive ? 600 : 400, color: isActive ? 'white' : 'rgba(255,255,255,0.7)', lineHeight: 1.4, marginBottom: 3 }}>
                    {i + 1}. {lesson.title}
                  </p>
                  {lesson.durationMinutes && (
                    <span style={{ fontSize: 11, color: 'rgba(255,255,255,0.35)' }}>{lesson.durationMinutes} min</span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main content */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', background: 'var(--surface)' }}>
        {/* Top bar */}
        <div style={{
          height: 54, borderBottom: '1.5px solid var(--border)', display: 'flex',
          alignItems: 'center', padding: '0 20px', gap: 16, flexShrink: 0, background: 'white'
        }}>
          <button onClick={() => setSidebarOpen(s => !s)} style={{ color: 'var(--ink-faint)', background: 'none', border: 'none', cursor: 'pointer', display: 'flex' }}>
            {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
          <span style={{ fontSize: 14, fontWeight: 600, color: 'var(--ink)', flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {currentLesson?.title || 'Select a lesson'}
          </span>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <span style={{ fontSize: 13, color: 'var(--ink-faint)' }}>
              {currentIdx + 1} / {lessons.length}
            </span>
            <button onClick={() => goLesson(-1)} disabled={currentIdx <= 0}
              className="btn btn-ghost" style={{ padding: '6px 10px', opacity: currentIdx <= 0 ? 0.4 : 1 }}>
              <ChevronLeft size={16} />
            </button>
            <button onClick={() => goLesson(1)} disabled={currentIdx >= lessons.length - 1}
              className="btn btn-ghost" style={{ padding: '6px 10px', opacity: currentIdx >= lessons.length - 1 ? 0.4 : 1 }}>
              <ChevronRight size={16} />
            </button>
          </div>
        </div>

        {/* Content area */}
        <div style={{ flex: 1, overflowY: 'auto' }}>
          {!currentLesson ? (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', flexDirection: 'column', gap: 16, color: 'var(--ink-faint)' }}>
              <BookOpen size={52} style={{ opacity: 0.2 }} />
              <p>Select a lesson to begin</p>
            </div>
          ) : (
            <div style={{ maxWidth: 900, margin: '0 auto', padding: '36px 32px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 24 }}>
                <h1 style={{ fontSize: 28, flex: 1 }}>{currentLesson.title}</h1>
                {currentLesson.completed && (
                  <span className="badge badge-emerald"><CheckCircle size={13} /> Completed</span>
                )}
              </div>

              {/* Video player */}
              {currentLesson.videoUrl && (
                <div style={{ marginBottom: 28, borderRadius: 'var(--radius)', overflow: 'hidden', background: 'black', aspectRatio: '16/9', position: 'relative' }}>
                  {currentLesson.videoUrl.includes('youtube.com') || currentLesson.videoUrl.includes('youtu.be') ? (
                    <iframe
                      src={currentLesson.videoUrl.replace('watch?v=', 'embed/')}
                      style={{ width: '100%', height: '100%', border: 'none' }}
                      allowFullScreen title={currentLesson.title}
                    />
                  ) : currentLesson.videoUrl.match(/\.(mp4|webm|ogg)$/i) ? (
                    <video controls style={{ width: '100%', height: '100%' }} src={`http://localhost:8080${currentLesson.videoUrl}`}>
                      Your browser does not support video.
                    </video>
                  ) : (
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', flexDirection: 'column', gap: 12, color: 'rgba(255,255,255,0.6)' }}>
                      <PlayCircle size={56} style={{ opacity: 0.4 }} />
                      <a href={currentLesson.videoUrl} target="_blank" rel="noreferrer" style={{ color: 'var(--violet-light)', fontSize: 14 }}>Open Video</a>
                    </div>
                  )}
                </div>
              )}

              {/* Content */}
              {currentLesson.content && (
                <div style={{
                  fontSize: 15, lineHeight: 1.85, color: 'var(--ink-muted)',
                  marginBottom: 28, whiteSpace: 'pre-line',
                  padding: '24px', background: 'var(--surface-2)', borderRadius: 'var(--radius)',
                  border: '1.5px solid var(--border)'
                }}>
                  <div style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 14 }}>
                    <FileText size={16} color="var(--violet)" />
                    <span style={{ fontWeight: 700, fontSize: 14, color: 'var(--ink)' }}>Lesson Notes</span>
                  </div>
                  {currentLesson.content}
                </div>
              )}

              {/* Resource link */}
              {currentLesson.resourceUrl && (
                <div style={{ marginBottom: 28 }}>
                  <a href={currentLesson.resourceUrl} target="_blank" rel="noreferrer"
                    className="btn btn-secondary" style={{ padding: '10px 18px' }}>
                    📎 Download Resources
                  </a>
                </div>
              )}

              {/* Actions */}
              <div style={{ display: 'flex', gap: 12, alignItems: 'center', paddingTop: 20, borderTop: '1.5px solid var(--border)' }}>
                {!currentLesson.completed ? (
                  <button onClick={handleComplete} disabled={completing} className="btn btn-primary" style={{ padding: '11px 24px' }}>
                    <CheckCircle size={16} />
                    {completing ? 'Marking...' : 'Mark as Complete'}
                  </button>
                ) : (
                  <span className="badge badge-emerald" style={{ padding: '10px 18px', fontSize: 14 }}>
                    <CheckCircle size={15} /> Lesson Completed
                  </span>
                )}
                {currentIdx < lessons.length - 1 && (
                  <button onClick={() => goLesson(1)} className="btn btn-ghost" style={{ padding: '11px 20px' }}>
                    Next Lesson <ChevronRight size={16} />
                  </button>
                )}
                {currentIdx === lessons.length - 1 && progress === 100 && (
                  <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 10 }}>
                    <span style={{ fontSize: 22 }}>🎉</span>
                    <span style={{ fontWeight: 700, color: 'var(--emerald)' }}>Course Complete!</span>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
