import React, { useEffect, useState } from 'react';
import { getInstructorCourses, createCourse, updateCourse, deleteCourse, addLesson, updateLesson, deleteLesson, uploadThumbnail } from '../services/api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import {
  Plus, Edit2, Trash2, ChevronDown, ChevronUp, Save, X,
  BookOpen, Users, Eye, EyeOff, Layers, Image, Video, Globe
} from 'lucide-react';

const CATEGORIES = ['Web Development', 'Data Science', 'Design', 'Business', 'Marketing', 'Photography', 'Music', 'Health', 'Finance', 'Programming', 'Mobile Development', 'Other'];
const LEVELS = ['BEGINNER', 'INTERMEDIATE', 'ADVANCED'];

const emptyCourse = {
  title: '', description: '', shortDescription: '', category: '', level: 'BEGINNER',
  language: 'English', durationHours: '', price: '', isFree: true, isPublished: false,
  requirements: '', whatYouLearn: '', thumbnail: ''
};

const emptyLesson = {
  title: '', content: '', videoUrl: '', orderIndex: 1, durationMinutes: '', isFreePreview: false
};

export default function InstructorDashboard() {
  const { user } = useAuth();
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCourseModal, setShowCourseModal] = useState(false);
  const [editingCourse, setEditingCourse] = useState(null);
  const [courseForm, setCourseForm] = useState(emptyCourse);
  const [expandedCourse, setExpandedCourse] = useState(null);
  const [showLessonModal, setShowLessonModal] = useState(false);
  const [editingLesson, setEditingLesson] = useState(null);
  const [lessonForm, setLessonForm] = useState(emptyLesson);
  const [lessonCourseId, setLessonCourseId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [uploadingThumb, setUploadingThumb] = useState(false);

  useEffect(() => {
    fetchCourses();
  }, []);

  const fetchCourses = () => {
    setLoading(true);
    getInstructorCourses().then(r => setCourses(r.data || [])).finally(() => setLoading(false));
  };

  // Course CRUD
  const openNewCourse = () => { setCourseForm(emptyCourse); setEditingCourse(null); setShowCourseModal(true); };
  const openEditCourse = (c) => {
    setCourseForm({
      title: c.title || '', description: c.description || '', shortDescription: c.shortDescription || '',
      category: c.category || '', level: c.level || 'BEGINNER', language: c.language || 'English',
      durationHours: c.durationHours || '', price: c.price || '', isFree: c.isFree ?? true,
      isPublished: c.isPublished ?? false, requirements: c.requirements || '',
      whatYouLearn: c.whatYouLearn || '', thumbnail: c.thumbnail || ''
    });
    setEditingCourse(c);
    setShowCourseModal(true);
  };

  const handleThumbnailUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploadingThumb(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await uploadThumbnail(fd);
      setCourseForm(f => ({ ...f, thumbnail: res.data.url }));
      toast.success('Thumbnail uploaded');
    } catch { toast.error('Upload failed'); }
    finally { setUploadingThumb(false); }
  };

  const handleSaveCourse = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        ...courseForm,
        durationHours: courseForm.durationHours ? parseInt(courseForm.durationHours) : null,
        price: courseForm.isFree ? null : (courseForm.price ? parseFloat(courseForm.price) : null)
      };
      if (editingCourse) {
        const res = await updateCourse(editingCourse.id, payload);
        setCourses(prev => prev.map(c => c.id === editingCourse.id ? res.data : c));
        toast.success('Course updated!');
      } else {
        const res = await createCourse(payload);
        setCourses(prev => [res.data, ...prev]);
        toast.success('Course created!');
      }
      setShowCourseModal(false);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save course');
    } finally { setSaving(false); }
  };

  const handleDeleteCourse = async (id) => {
    if (!window.confirm('Delete this course? All lessons will be removed.')) return;
    try {
      await deleteCourse(id);
      setCourses(prev => prev.filter(c => c.id !== id));
      toast.success('Course deleted');
    } catch { toast.error('Failed to delete'); }
  };

  // Lesson CRUD
  const openNewLesson = (courseId, lessonCount) => {
    setLessonForm({ ...emptyLesson, orderIndex: lessonCount + 1 });
    setEditingLesson(null);
    setLessonCourseId(courseId);
    setShowLessonModal(true);
  };

  const openEditLesson = (lesson, courseId) => {
    setLessonForm({
      title: lesson.title || '', content: lesson.content || '',
      videoUrl: lesson.videoUrl || '', orderIndex: lesson.orderIndex || 1,
      durationMinutes: lesson.durationMinutes || '', isFreePreview: lesson.isFreePreview || false
    });
    setEditingLesson(lesson);
    setLessonCourseId(courseId);
    setShowLessonModal(true);
  };

  const handleSaveLesson = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        ...lessonForm,
        orderIndex: parseInt(lessonForm.orderIndex) || 1,
        durationMinutes: lessonForm.durationMinutes ? parseInt(lessonForm.durationMinutes) : null
      };
      if (editingLesson) {
        const res = await updateLesson(editingLesson.id, payload);
        setCourses(prev => prev.map(c => {
          if (!c.lessons) return c;
          return { ...c, lessons: c.lessons.map(l => l.id === editingLesson.id ? res.data : l) };
        }));
        toast.success('Lesson updated!');
      } else {
        const res = await addLesson(lessonCourseId, payload);
        setCourses(prev => prev.map(c => {
          if (c.id !== lessonCourseId) return c;
          return { ...c, lessons: [...(c.lessons || []), res.data] };
        }));
        toast.success('Lesson added!');
      }
      setShowLessonModal(false);
    } catch { toast.error('Failed to save lesson'); }
    finally { setSaving(false); }
  };

  const handleDeleteLesson = async (lessonId, courseId) => {
    if (!window.confirm('Delete this lesson?')) return;
    try {
      await deleteLesson(lessonId);
      setCourses(prev => prev.map(c => {
        if (c.id !== courseId || !c.lessons) return c;
        return { ...c, lessons: c.lessons.filter(l => l.id !== lessonId) };
      }));
      toast.success('Lesson deleted');
    } catch { toast.error('Failed to delete lesson'); }
  };

  const inputStyle = { marginBottom: 0 };
  const labelStyle = { fontSize: 13, fontWeight: 600, color: 'var(--ink-muted)', display: 'block', marginBottom: 5 };

  const Modal = ({ title, onClose, children, onSubmit }) => (
    <div style={{
      position: 'fixed', inset: 0, background: 'rgba(15,14,23,0.6)', zIndex: 2000,
      display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20, backdropFilter: 'blur(4px)'
    }}>
      <div style={{
        background: 'white', borderRadius: 'var(--radius)', width: '100%', maxWidth: 640,
        maxHeight: '90vh', overflow: 'hidden', display: 'flex', flexDirection: 'column',
        boxShadow: 'var(--shadow-lg)'
      }}>
        <div style={{ padding: '20px 24px', borderBottom: '1.5px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexShrink: 0 }}>
          <h2 style={{ fontSize: 18, fontFamily: 'sans-serif', fontWeight: 700 }}>{title}</h2>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--ink-faint)', padding: 4 }}>
            <X size={20} />
          </button>
        </div>
        <form onSubmit={onSubmit} style={{ flex: 1, overflowY: 'auto', padding: 24, display: 'flex', flexDirection: 'column', gap: 16 }}>
          {children}
          <div style={{ display: 'flex', gap: 10, paddingTop: 8, borderTop: '1.5px solid var(--border)', flexShrink: 0 }}>
            <button type="submit" className="btn btn-primary" disabled={saving} style={{ padding: '11px 24px' }}>
              <Save size={15} /> {saving ? 'Saving…' : 'Save'}
            </button>
            <button type="button" onClick={onClose} className="btn btn-ghost" style={{ padding: '11px 20px' }}>Cancel</button>
          </div>
        </form>
      </div>
    </div>
  );

  return (
    <div style={{ padding: '36px 0 60px' }}>
      <div className="page-container">
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 32 }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 6 }}>
              <div style={{ width: 40, height: 40, background: 'linear-gradient(135deg, var(--violet), var(--amber-dark))', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Layers size={20} color="white" />
              </div>
              <h1 style={{ fontSize: 32 }}>Instructor Studio</h1>
            </div>
            <p style={{ color: 'var(--ink-faint)', fontSize: 15 }}>{courses.length} course{courses.length !== 1 ? 's' : ''} • Welcome, {user?.firstName}</p>
          </div>
          <button onClick={openNewCourse} className="btn btn-primary" style={{ padding: '11px 22px' }}>
            <Plus size={16} /> New Course
          </button>
        </div>

        {/* Stats */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px,1fr))', gap: 14, marginBottom: 32 }}>
          {[
            { icon: BookOpen, label: 'Total Courses', value: courses.length, color: 'var(--violet)' },
            { icon: Eye, label: 'Published', value: courses.filter(c => c.isPublished).length, color: 'var(--emerald)' },
            { icon: EyeOff, label: 'Drafts', value: courses.filter(c => !c.isPublished).length, color: 'var(--amber-dark)' },
            { icon: Users, label: 'Total Students', value: courses.reduce((s, c) => s + (c.totalEnrollments || 0), 0), color: 'var(--ruby)' },
          ].map(({ icon: Icon, label, value, color }) => (
            <div key={label} className="card" style={{ padding: 18, display: 'flex', gap: 12, alignItems: 'center' }}>
              <div style={{ width: 40, height: 40, background: `${color}18`, borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Icon size={18} color={color} />
              </div>
              <div>
                <div style={{ fontSize: 22, fontWeight: 800, lineHeight: 1 }}>{value}</div>
                <div style={{ fontSize: 12, color: 'var(--ink-faint)', marginTop: 3 }}>{label}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Courses list */}
        {loading ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {Array(3).fill(0).map((_, i) => <div key={i} className="skeleton" style={{ height: 90, borderRadius: 'var(--radius)' }} />)}
          </div>
        ) : courses.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '80px 0' }}>
            <BookOpen size={56} style={{ opacity: 0.15, marginBottom: 20 }} />
            <h2 style={{ color: 'var(--ink-muted)', marginBottom: 10 }}>No courses yet</h2>
            <p style={{ color: 'var(--ink-faint)', marginBottom: 24 }}>Create your first course to start teaching</p>
            <button onClick={openNewCourse} className="btn btn-primary"><Plus size={16} /> Create First Course</button>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {courses.map(course => {
              const isExpanded = expandedCourse === course.id;
              const lessons = (course.lessons || []).sort((a, b) => (a.orderIndex || 0) - (b.orderIndex || 0));
              const thumbnail = course.thumbnail
                ? (course.thumbnail.startsWith('http') ? course.thumbnail : `http://localhost:8080${course.thumbnail}`)
                : null;

              return (
                <div key={course.id} className="card" style={{ overflow: 'visible' }}>
                  {/* Course row */}
                  <div style={{ display: 'flex', gap: 16, alignItems: 'center', padding: '16px 20px' }}>
                    <div style={{
                      width: 64, height: 46, borderRadius: 8, overflow: 'hidden', flexShrink: 0,
                      background: 'var(--surface-3)', display: 'flex', alignItems: 'center', justifyContent: 'center'
                    }}>
                      {thumbnail
                        ? <img src={thumbnail} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                        : <BookOpen size={20} color="var(--ink-faint)" />
                      }
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', marginBottom: 4 }}>
                        <span style={{ fontSize: 15, fontWeight: 700 }}>{course.title}</span>
                        <span className={`badge ${course.isPublished ? 'badge-emerald' : 'badge-amber'}`} style={{ fontSize: 11 }}>
                          {course.isPublished ? 'Published' : 'Draft'}
                        </span>
                        {course.isFree && <span className="badge badge-violet" style={{ fontSize: 11 }}>Free</span>}
                      </div>
                      <div style={{ display: 'flex', gap: 14, fontSize: 12, color: 'var(--ink-faint)', flexWrap: 'wrap' }}>
                        {course.category && <span>{course.category}</span>}
                        <span>{lessons.length} lesson{lessons.length !== 1 ? 's' : ''}</span>
                        <span><Users size={11} style={{ display: 'inline', marginRight: 3 }} />{course.totalEnrollments || 0} students</span>
                        {course.level && <span>{course.level}</span>}
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: 8, flexShrink: 0 }}>
                      <button onClick={() => openEditCourse(course)} className="btn btn-ghost" style={{ padding: '7px 14px', fontSize: 13 }}>
                        <Edit2 size={13} /> Edit
                      </button>
                      <button onClick={() => handleDeleteCourse(course.id)} className="btn btn-danger" style={{ padding: '7px 12px', fontSize: 13 }}>
                        <Trash2 size={13} />
                      </button>
                      <button onClick={() => setExpandedCourse(isExpanded ? null : course.id)}
                        className="btn btn-secondary" style={{ padding: '7px 14px', fontSize: 13 }}>
                        {isExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                        {isExpanded ? 'Hide' : 'Lessons'}
                      </button>
                    </div>
                  </div>

                  {/* Lessons panel */}
                  {isExpanded && (
                    <div style={{ borderTop: '1.5px solid var(--border)', background: 'var(--surface-2)' }}>
                      <div style={{ padding: '14px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{ fontSize: 14, fontWeight: 600, color: 'var(--ink-muted)' }}>Curriculum — {lessons.length} lessons</span>
                        <button onClick={() => openNewLesson(course.id, lessons.length)} className="btn btn-primary" style={{ padding: '7px 16px', fontSize: 13 }}>
                          <Plus size={13} /> Add Lesson
                        </button>
                      </div>
                      {lessons.length === 0 ? (
                        <div style={{ padding: '24px 20px', textAlign: 'center', color: 'var(--ink-faint)', fontSize: 14 }}>
                          No lessons yet. Add your first lesson to get started.
                        </div>
                      ) : (
                        lessons.map((lesson, i) => (
                          <div key={lesson.id} style={{
                            display: 'flex', gap: 12, alignItems: 'center', padding: '11px 20px',
                            borderTop: '1px solid var(--border)', background: 'white'
                          }}>
                            <span style={{ width: 24, height: 24, background: 'var(--violet-pale)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 700, color: 'var(--violet)', flexShrink: 0 }}>{i + 1}</span>
                            <div style={{ flex: 1, minWidth: 0 }}>
                              <span style={{ fontSize: 14, fontWeight: 600, display: 'block', marginBottom: 2 }}>{lesson.title}</span>
                              <div style={{ display: 'flex', gap: 10, fontSize: 11, color: 'var(--ink-faint)' }}>
                                {lesson.videoUrl && <span>📹 Video</span>}
                                {lesson.content && <span>📄 Notes</span>}
                                {lesson.durationMinutes && <span>⏱ {lesson.durationMinutes}m</span>}
                                {lesson.isFreePreview && <span className="badge badge-emerald" style={{ fontSize: 10 }}>Preview</span>}
                              </div>
                            </div>
                            <div style={{ display: 'flex', gap: 6, flexShrink: 0 }}>
                              <button onClick={() => openEditLesson(lesson, course.id)} className="btn btn-ghost" style={{ padding: '5px 10px', fontSize: 12 }}>
                                <Edit2 size={12} /> Edit
                              </button>
                              <button onClick={() => handleDeleteLesson(lesson.id, course.id)} className="btn btn-danger" style={{ padding: '5px 8px' }}>
                                <Trash2 size={12} />
                              </button>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Course Modal */}
      {showCourseModal && (
        <Modal
          title={editingCourse ? 'Edit Course' : 'Create New Course'}
          onClose={() => setShowCourseModal(false)}
          onSubmit={handleSaveCourse}
        >
          <div>
            <label style={labelStyle}>Course Title *</label>
            <input value={courseForm.title} onChange={e => setCourseForm(f => ({ ...f, title: e.target.value }))} required placeholder="e.g. Complete Web Development Bootcamp" />
          </div>
          <div>
            <label style={labelStyle}>Short Description</label>
            <input value={courseForm.shortDescription} onChange={e => setCourseForm(f => ({ ...f, shortDescription: e.target.value }))} placeholder="One-line summary of the course" />
          </div>
          <div>
            <label style={labelStyle}>Full Description *</label>
            <textarea value={courseForm.description} onChange={e => setCourseForm(f => ({ ...f, description: e.target.value }))}
              required rows={4} placeholder="Describe what students will learn…" style={{ fontFamily: 'inherit', resize: 'vertical' }} />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
            <div>
              <label style={labelStyle}>Category</label>
              <select value={courseForm.category} onChange={e => setCourseForm(f => ({ ...f, category: e.target.value }))}>
                <option value="">Select category</option>
                {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label style={labelStyle}>Level</label>
              <select value={courseForm.level} onChange={e => setCourseForm(f => ({ ...f, level: e.target.value }))}>
                {LEVELS.map(l => <option key={l} value={l}>{l}</option>)}
              </select>
            </div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
            <div>
              <label style={labelStyle}><Globe size={12} style={{ display: 'inline', marginRight: 4 }} />Language</label>
              <input value={courseForm.language} onChange={e => setCourseForm(f => ({ ...f, language: e.target.value }))} placeholder="English" />
            </div>
            <div>
              <label style={labelStyle}>Duration (hours)</label>
              <input type="number" min="0" value={courseForm.durationHours} onChange={e => setCourseForm(f => ({ ...f, durationHours: e.target.value }))} placeholder="e.g. 12" />
            </div>
          </div>
          <div>
            <label style={labelStyle}>Thumbnail Image</label>
            <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
              <label style={{
                flex: 1, padding: '9px 14px', border: '1.5px dashed var(--border)', borderRadius: 8,
                cursor: 'pointer', fontSize: 13, color: 'var(--ink-faint)', display: 'flex', gap: 8, alignItems: 'center'
              }}>
                <Image size={15} /> {uploadingThumb ? 'Uploading…' : courseForm.thumbnail ? 'Change thumbnail' : 'Upload thumbnail'}
                <input type="file" accept="image/*" onChange={handleThumbnailUpload} style={{ display: 'none' }} />
              </label>
              {courseForm.thumbnail && (
                <img src={courseForm.thumbnail.startsWith('http') ? courseForm.thumbnail : `http://localhost:8080${courseForm.thumbnail}`}
                  alt="thumb" style={{ width: 60, height: 40, objectFit: 'cover', borderRadius: 6, border: '1.5px solid var(--border)' }} />
              )}
            </div>
            <input value={courseForm.thumbnail} onChange={e => setCourseForm(f => ({ ...f, thumbnail: e.target.value }))}
              placeholder="Or paste image URL…" style={{ marginTop: 8 }} />
          </div>
          <div>
            <label style={labelStyle}>What students will learn (one per line)</label>
            <textarea value={courseForm.whatYouLearn} onChange={e => setCourseForm(f => ({ ...f, whatYouLearn: e.target.value }))}
              rows={3} placeholder="Build responsive websites&#10;Use React and Spring Boot&#10;Deploy to production" style={{ fontFamily: 'inherit', resize: 'vertical' }} />
          </div>
          <div>
            <label style={labelStyle}>Requirements (one per line)</label>
            <textarea value={courseForm.requirements} onChange={e => setCourseForm(f => ({ ...f, requirements: e.target.value }))}
              rows={2} placeholder="Basic HTML knowledge&#10;A computer with internet" style={{ fontFamily: 'inherit', resize: 'vertical' }} />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
            <div>
              <label style={labelStyle}>Pricing</label>
              <div style={{ display: 'flex', gap: 8 }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, cursor: 'pointer', padding: '9px 14px', border: `1.5px solid ${courseForm.isFree ? 'var(--violet)' : 'var(--border)'}`, borderRadius: 8, background: courseForm.isFree ? 'var(--violet-pale)' : 'white', flex: 1, justifyContent: 'center' }}>
                  <input type="radio" name="pricing" checked={courseForm.isFree} onChange={() => setCourseForm(f => ({ ...f, isFree: true }))} style={{ width: 'auto' }} />
                  Free
                </label>
                <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, cursor: 'pointer', padding: '9px 14px', border: `1.5px solid ${!courseForm.isFree ? 'var(--violet)' : 'var(--border)'}`, borderRadius: 8, background: !courseForm.isFree ? 'var(--violet-pale)' : 'white', flex: 1, justifyContent: 'center' }}>
                  <input type="radio" name="pricing" checked={!courseForm.isFree} onChange={() => setCourseForm(f => ({ ...f, isFree: false }))} style={{ width: 'auto' }} />
                  Paid
                </label>
              </div>
            </div>
            {!courseForm.isFree && (
              <div>
                <label style={labelStyle}>Price (USD)</label>
                <input type="number" min="0" step="0.01" value={courseForm.price} onChange={e => setCourseForm(f => ({ ...f, price: e.target.value }))} placeholder="29.99" />
              </div>
            )}
          </div>
          <div>
            <label style={{ ...labelStyle, display: 'flex', gap: 10, alignItems: 'center', cursor: 'pointer', marginBottom: 0 }}>
              <input type="checkbox" checked={courseForm.isPublished} onChange={e => setCourseForm(f => ({ ...f, isPublished: e.target.checked }))}
                style={{ width: 'auto' }} />
              <span>Publish course (visible to students)</span>
            </label>
          </div>
        </Modal>
      )}

      {/* Lesson Modal */}
      {showLessonModal && (
        <Modal
          title={editingLesson ? 'Edit Lesson' : 'Add Lesson'}
          onClose={() => setShowLessonModal(false)}
          onSubmit={handleSaveLesson}
        >
          <div>
            <label style={labelStyle}>Lesson Title *</label>
            <input value={lessonForm.title} onChange={e => setLessonForm(f => ({ ...f, title: e.target.value }))} required placeholder="e.g. Introduction to React Hooks" />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
            <div>
              <label style={labelStyle}>Order</label>
              <input type="number" min="1" value={lessonForm.orderIndex} onChange={e => setLessonForm(f => ({ ...f, orderIndex: e.target.value }))} />
            </div>
            <div>
              <label style={labelStyle}>Duration (minutes)</label>
              <input type="number" min="0" value={lessonForm.durationMinutes} onChange={e => setLessonForm(f => ({ ...f, durationMinutes: e.target.value }))} placeholder="e.g. 15" />
            </div>
          </div>
          <div>
            <label style={labelStyle}><Video size={12} style={{ display: 'inline', marginRight: 4 }} />Video URL</label>
            <input value={lessonForm.videoUrl} onChange={e => setLessonForm(f => ({ ...f, videoUrl: e.target.value }))}
              placeholder="YouTube URL, or direct MP4 link" />
            <p style={{ fontSize: 11, color: 'var(--ink-faint)', marginTop: 4 }}>Supports YouTube, Vimeo, or direct video file links</p>
          </div>
          <div>
            <label style={labelStyle}>Lesson Notes / Content</label>
            <textarea value={lessonForm.content} onChange={e => setLessonForm(f => ({ ...f, content: e.target.value }))}
              rows={5} placeholder="Add lesson notes, key concepts, code snippets…" style={{ fontFamily: 'inherit', resize: 'vertical' }} />
          </div>
          <div>
            <label style={{ ...labelStyle, display: 'flex', gap: 10, alignItems: 'center', cursor: 'pointer', marginBottom: 0 }}>
              <input type="checkbox" checked={lessonForm.isFreePreview} onChange={e => setLessonForm(f => ({ ...f, isFreePreview: e.target.checked }))}
                style={{ width: 'auto' }} />
              <span>Free preview (non-enrolled students can view)</span>
            </label>
          </div>
        </Modal>
      )}
    </div>
  );
}
