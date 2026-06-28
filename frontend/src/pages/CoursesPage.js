import React, { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { getCourses, getCategories } from '../services/api';
import CourseCard from '../components/course/CourseCard';
import { Search, SlidersHorizontal, BookOpen } from 'lucide-react';

const LEVELS = ['BEGINNER', 'INTERMEDIATE', 'ADVANCED'];
const SORTS = [{ val: 'popular', label: 'Most Popular' }, { val: 'newest', label: 'Newest' }, { val: 'rating', label: 'Top Rated' }];

export default function CoursesPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [courses, setCourses] = useState([]);
  const [categories, setCategories] = useState([]);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);
  const [loading, setLoading] = useState(true);

  const [keyword, setKeyword] = useState(searchParams.get('keyword') || '');
  const [category, setCategory] = useState(searchParams.get('category') || '');
  const [level, setLevel] = useState('');
  const [sort, setSort] = useState('popular');
  const [page, setPage] = useState(0);
  const [searchInput, setSearchInput] = useState(keyword);

  useEffect(() => { getCategories().then(r => setCategories(r.data || [])); }, []);

  const fetchCourses = useCallback(() => {
    setLoading(true);
    getCourses({ keyword, category, level, sort, page, size: 9 })
      .then(r => {
        setCourses(r.data.content || []);
        setTotalPages(r.data.totalPages || 0);
        setTotalElements(r.data.totalElements || 0);
      })
      .finally(() => setLoading(false));
  }, [keyword, category, level, sort, page]);

  useEffect(() => { fetchCourses(); }, [fetchCourses]);

  const handleSearch = (e) => {
    e.preventDefault();
    setKeyword(searchInput);
    setPage(0);
  };

  const filterBtn = (active, onClick, label) => (
    <button onClick={onClick} style={{
      padding: '7px 14px', borderRadius: 100, fontSize: 13, fontWeight: 600, cursor: 'pointer',
      border: `1.5px solid ${active ? 'var(--violet)' : 'var(--border)'}`,
      background: active ? 'var(--violet)' : 'transparent',
      color: active ? 'white' : 'var(--ink-muted)',
      transition: 'all 0.15s'
    }}>{label}</button>
  );

  return (
    <div style={{ padding: '32px 0 60px' }}>
      <div className="page-container">
        {/* Header */}
        <div style={{ marginBottom: 32 }}>
          <h1 style={{ fontSize: 38, marginBottom: 8 }}>All Courses</h1>
          <p style={{ color: 'var(--ink-faint)', fontSize: 15 }}>
            {totalElements > 0 ? `${totalElements} courses available` : 'Explore our full library'}
          </p>
        </div>

        {/* Search & Sort */}
        <div style={{ display: 'flex', gap: 12, marginBottom: 24, flexWrap: 'wrap' }}>
          <form onSubmit={handleSearch} style={{ flex: 1, minWidth: 240, display: 'flex', gap: 8 }}>
            <div style={{ flex: 1, position: 'relative' }}>
              <Search size={16} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--ink-faint)' }} />
              <input value={searchInput} onChange={e => setSearchInput(e.target.value)}
                placeholder="Search courses…" style={{ paddingLeft: 38 }} />
            </div>
            <button type="submit" className="btn btn-primary" style={{ padding: '10px 20px' }}>Search</button>
          </form>

          <select value={sort} onChange={e => { setSort(e.target.value); setPage(0); }}
            style={{ width: 'auto', padding: '10px 14px' }}>
            {SORTS.map(s => <option key={s.val} value={s.val}>{s.label}</option>)}
          </select>
        </div>

        {/* Filters */}
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 28, alignItems: 'center' }}>
          <SlidersHorizontal size={15} color="var(--ink-faint)" />
          {filterBtn(category === '', () => { setCategory(''); setPage(0); }, 'All Categories')}
          {categories.map(cat => filterBtn(category === cat, () => { setCategory(category === cat ? '' : cat); setPage(0); }, cat))}

          <div style={{ height: 20, width: 1, background: 'var(--border)', margin: '0 4px' }} />

          {filterBtn(level === '', () => { setLevel(''); setPage(0); }, 'All Levels')}
          {LEVELS.map(l => filterBtn(level === l, () => { setLevel(level === l ? '' : l); setPage(0); }, l.charAt(0) + l.slice(1).toLowerCase()))}
        </div>

        {/* Grid */}
        {loading ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 20 }}>
            {Array(9).fill(0).map((_, i) => <div key={i} className="skeleton" style={{ height: 340, borderRadius: 'var(--radius)' }} />)}
          </div>
        ) : courses.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '80px 0', color: 'var(--ink-faint)' }}>
            <BookOpen size={52} style={{ opacity: 0.2, marginBottom: 16 }} />
            <h3 style={{ marginBottom: 8, color: 'var(--ink-muted)' }}>No courses found</h3>
            <p>Try different keywords or filters</p>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 20 }}>
            {courses.map(course => <CourseCard key={course.id} course={course} />)}
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginTop: 40 }}>
            <button className="btn btn-ghost" onClick={() => setPage(p => p - 1)} disabled={page === 0}
              style={{ opacity: page === 0 ? 0.4 : 1 }}>← Prev</button>
            {Array.from({ length: Math.min(totalPages, 7) }, (_, i) => i).map(i => (
              <button key={i} onClick={() => setPage(i)} style={{
                width: 38, height: 38, borderRadius: 8, border: `1.5px solid ${page === i ? 'var(--violet)' : 'var(--border)'}`,
                background: page === i ? 'var(--violet)' : 'transparent',
                color: page === i ? 'white' : 'var(--ink-muted)', fontWeight: 600, cursor: 'pointer', fontSize: 14
              }}>{i + 1}</button>
            ))}
            <button className="btn btn-ghost" onClick={() => setPage(p => p + 1)} disabled={page >= totalPages - 1}
              style={{ opacity: page >= totalPages - 1 ? 0.4 : 1 }}>Next →</button>
          </div>
        )}
      </div>
    </div>
  );
}
