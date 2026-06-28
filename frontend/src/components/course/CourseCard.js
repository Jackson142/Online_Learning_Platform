import React from 'react';
import { Link } from 'react-router-dom';
import { Clock, Users, BarChart2 } from 'lucide-react';
import StarRating from '../common/StarRating';

const LEVEL_COLORS = {
  BEGINNER: 'badge-emerald',
  INTERMEDIATE: 'badge-amber',
  ADVANCED: 'badge-ruby'
};

const PLACEHOLDER = (title) => `https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=400&h=225&fit=crop&q=80`;

export default function CourseCard({ course }) {
  const thumbnail = course.thumbnail
    ? (course.thumbnail.startsWith('http') ? course.thumbnail : `http://localhost:8080${course.thumbnail}`)
    : PLACEHOLDER(course.title);

  return (
    <Link to={`/courses/${course.id}`} style={{ textDecoration: 'none' }}>
      <div className="card" style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
        {/* Thumbnail */}
        <div style={{ position: 'relative', paddingTop: '56.25%', overflow: 'hidden', background: 'var(--surface-3)' }}>
          <img
            src={thumbnail}
            alt={course.title}
            style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }}
            onError={e => { e.target.src = PLACEHOLDER(); }}
          />
          {course.isFree && (
            <span className="badge badge-emerald" style={{ position: 'absolute', top: 10, left: 10 }}>FREE</span>
          )}
          {course.level && (
            <span className={`badge ${LEVEL_COLORS[course.level] || 'badge-violet'}`}
              style={{ position: 'absolute', top: 10, right: 10 }}>
              {course.level}
            </span>
          )}
        </div>

        {/* Body */}
        <div style={{ padding: '16px', flex: 1, display: 'flex', flexDirection: 'column', gap: 10 }}>
          {course.category && (
            <span style={{ fontSize: 11, fontWeight: 700, color: 'var(--violet)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
              {course.category}
            </span>
          )}
          <h3 style={{ fontSize: 15, fontWeight: 700, lineHeight: 1.35, color: 'var(--ink)', fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
            {course.title}
          </h3>
          {course.shortDescription && (
            <p style={{ fontSize: 13, color: 'var(--ink-faint)', lineHeight: 1.5, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
              {course.shortDescription}
            </p>
          )}

          {course.instructor && (
            <p style={{ fontSize: 12, color: 'var(--ink-faint)' }}>
              by <strong style={{ color: 'var(--ink-muted)' }}>{course.instructor.firstName} {course.instructor.lastName}</strong>
            </p>
          )}

          <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap', marginTop: 'auto' }}>
            <StarRating rating={course.rating} size={13} />
            {course.totalRatings > 0 && (
              <span style={{ fontSize: 12, color: 'var(--ink-faint)' }}>({course.totalRatings})</span>
            )}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 16, paddingTop: 10, borderTop: '1px solid var(--border)' }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 12, color: 'var(--ink-faint)' }}>
              <Users size={13} /> {course.totalEnrollments || 0}
            </span>
            {course.durationHours && (
              <span style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 12, color: 'var(--ink-faint)' }}>
                <Clock size={13} /> {course.durationHours}h
              </span>
            )}
            <span style={{ marginLeft: 'auto', fontWeight: 700, fontSize: 15, color: course.isFree ? 'var(--emerald)' : 'var(--ink)' }}>
              {course.isFree ? 'Free' : course.price ? `$${course.price}` : 'Free'}
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}
