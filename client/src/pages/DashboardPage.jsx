import React, { useState, useEffect } from 'react';
import { progressService } from '../services/progressService';
import { courseService } from '../services/courseService';
import { OverallProgressCard } from '../components/dashboard/OverallProgressCard';
import { StatsGrid } from '../components/dashboard/StatsGrid';
import { SkillProgressCard } from '../components/dashboard/SkillProgressCard';
import { RecentActivityFeed } from '../components/dashboard/RecentActivityFeed';
import { ChapterAccordion } from '../components/course/ChapterAccordion';
import { SearchAndFilter } from '../components/course/SearchAndFilter';
import { UnitModal } from '../components/course/UnitModal';
import { RefreshCw, AlertCircle, BookOpen } from 'lucide-react';

export const DashboardPage = ({ activeTab = 'dashboard' }) => {
  const [summary, setSummary] = useState(null);
  const [courseDetails, setCourseDetails] = useState(null);
  const [progressMap, setProgressMap] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Filter & Search states
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  // Interactive Modal state
  const [selectedUnit, setSelectedUnit] = useState(null);

  const fetchDashboardData = async () => {
    setLoading(true);
    setError(null);
    try {
      // 1. Fetch dashboard summary
      const summaryRes = await progressService.getDashboardSummary();
      if (!summaryRes.success || !summaryRes.data) {
        throw new Error('Failed to load dashboard metrics');
      }
      setSummary(summaryRes.data);

      const courseId = summaryRes.data.course.id;

      // 2. Parallel fetch: Course hierarchy and raw Progress records
      const [courseRes, rawProgressRes] = await Promise.all([
        courseService.getCourseById(courseId),
        progressService.getMyProgress(),
      ]);

      if (courseRes.success && courseRes.data) {
        setCourseDetails(courseRes.data);
      }

      // Map progress by unitId for O(1) lookup
      if (rawProgressRes.success && rawProgressRes.data) {
        const map = {};
        rawProgressRes.data.forEach((p) => {
          const unitId = p.unitId?._id || p.unitId;
          map[unitId] = {
            status: p.status,
            scorePercentage: p.scorePercentage,
            completedAt: p.completedAt,
          };
        });
        setProgressMap(map);
      }
    } catch (err) {
      console.error('[DashboardPage] Error loading data:', err);
      setError(err.message || 'Unable to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  // Filter units according to search and status
  const filterUnits = (units = []) => {
    return units.filter((unit) => {
      // 1. Text search match
      const titleMatch = unit.title.toLowerCase().includes(searchQuery.toLowerCase());
      const descMatch = (unit.description || '').toLowerCase().includes(searchQuery.toLowerCase());
      const matchesSearch = titleMatch || descMatch;

      // 2. Status match
      const currentStatus = progressMap[unit._id]?.status || 'yet_to_start';
      const matchesStatus = statusFilter === 'all' || currentStatus === statusFilter;

      return matchesSearch && matchesStatus;
    });
  };

  if (loading) {
    return (
      <div className="container" style={{ textAlign: 'center', padding: '6rem 0' }}>
        <RefreshCw size={36} color="var(--primary)" className="animate-spin" style={{ margin: '0 auto 1rem' }} />
        <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--neutral-dark)' }}>
          Loading your learning metrics...
        </h3>
        <p style={{ color: 'var(--neutral-muted)', fontSize: '0.9rem', marginTop: '0.25rem' }}>
          Calculating progress, skill masteries, and curriculum state.
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container" style={{ padding: '4rem 1.5rem', maxWidth: '600px' }}>
        <div className="card" style={{ textAlign: 'center', padding: '2.5rem' }}>
          <AlertCircle size={40} color="#dc2626" style={{ margin: '0 auto 1rem' }} />
          <h2 style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--neutral-dark)' }}>
            Failed to Load Dashboard
          </h2>
          <p style={{ color: 'var(--neutral-muted)', fontSize: '0.95rem', margin: '0.5rem 0 1.5rem' }}>
            {error}
          </p>
          <button onClick={fetchDashboardData} className="btn btn-primary">
            <RefreshCw size={16} /> Try Again
          </button>
        </div>
      </div>
    );
  }

  const counts = {
    total: summary?.progress?.totalUnits || 0,
    completed: summary?.progress?.completedUnits || 0,
    inProgress: summary?.progress?.inProgressUnits || 0,
    yetToStart: summary?.progress?.yetToStartUnits || 0,
  };

  return (
    <div className="container" style={{ paddingTop: '1.5rem', paddingBottom: '4rem' }}>
      {/* 1. Hero Overall Progress Card */}
      <OverallProgressCard
        summary={summary}
        onExploreCurriculum={() => {
          const curriculumElem = document.getElementById('curriculum-section');
          if (curriculumElem) curriculumElem.scrollIntoView({ behavior: 'smooth' });
        }}
      />

      {/* 2. Key Stats Grid */}
      <StatsGrid progress={summary?.progress} />

      {/* 3. Analytics Matrix: Skills (Left) & Recent Activity (Right) */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
          gap: '1.5rem',
          marginTop: '1.5rem',
        }}
      >
        <SkillProgressCard skills={summary?.skillProgress} />
        <RecentActivityFeed activities={summary?.recentActivities} />
      </div>

      {/* 4. Curriculum Explorer Section */}
      <section id="curriculum-section" style={{ marginTop: '3rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.25rem', flexWrap: 'wrap', gap: '0.5rem' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <BookOpen size={20} color="var(--primary)" />
              <h2 style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--neutral-dark)' }}>
                Course Curriculum & Lessons
              </h2>
            </div>
            <p style={{ fontSize: '0.875rem', color: 'var(--neutral-muted)', marginTop: '0.2rem' }}>
              Select any unit to inspect prompts, practice exercises, and mark lessons complete.
            </p>
          </div>
        </div>

        {/* Search & Filter Bar */}
        <SearchAndFilter
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          statusFilter={statusFilter}
          setStatusFilter={setStatusFilter}
          counts={counts}
        />

        {/* Chapter Accordion List */}
        {courseDetails?.chapters?.length > 0 ? (
          <div>
            {courseDetails.chapters.map((chapter, idx) => {
              const filteredChapterUnits = filterUnits(chapter.units || []);
              
              // If there's a filter/search active and chapter has no matching units, hide chapter
              if ((searchQuery || statusFilter !== 'all') && filteredChapterUnits.length === 0) {
                return null;
              }

              return (
                <ChapterAccordion
                  key={chapter._id}
                  chapter={chapter}
                  units={filteredChapterUnits}
                  progressMap={progressMap}
                  onSelectUnit={(unit) => setSelectedUnit(unit)}
                  defaultExpanded={idx === 0 || statusFilter !== 'all' || !!searchQuery}
                />
              );
            })}
          </div>
        ) : (
          <div className="card" style={{ textAlign: 'center', padding: '3rem' }}>
            <p style={{ color: 'var(--neutral-muted)' }}>No curriculum chapters found.</p>
          </div>
        )}
      </section>

      {/* 5. Interactive Unit Modal */}
      {selectedUnit && (
        <UnitModal
          unit={selectedUnit}
          currentStatus={progressMap[selectedUnit._id]?.status || 'yet_to_start'}
          onClose={() => setSelectedUnit(null)}
          onProgressUpdated={fetchDashboardData}
        />
      )}
    </div>
  );
};

