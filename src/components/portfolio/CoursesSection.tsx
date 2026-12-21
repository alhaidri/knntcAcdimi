'use client';

import { useEffect, useState } from 'react';
import { usePortfolioStore } from '@/store/usePortfolioStore';
import { GraduationCap, Star, Users, BookOpen, Lock } from 'lucide-react';

interface Course {
  id: string;
  title: string;
  titleAr: string | null;
  description: string;
  descriptionAr: string | null;
  price: string;
  presenter: string | null;
  company: string | null;
  rating: number | null;
  students: number | null;
  certName: string | null;
  tags: string | null;
  published?: boolean;
}

export default function CoursesSection() {
  const { t, language, getColors, fontFamily, setActiveSection, openCourseDetail } = usePortfolioStore();
  const colors = getColors();
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/courses')
      .then(r => { if (!r.ok) throw new Error(); return r.json(); })
      .then(data => { setCourses(Array.isArray(data) ? data : []); setLoading(false); })
      .catch(() => { setCourses([]); setLoading(false); });
  }, []);

  return (
    <div className="px-6 sm:px-10 py-8" dir={language === 'ar' ? 'rtl' : 'ltr'}>
      {/* Back button */}
      <button
        onClick={() => setActiveSection('home')}
        className="text-xs text-[#666] hover:text-[#aaa] font-mono mb-4 flex items-center gap-1 transition-colors"
      >
        <span>{'<'}</span> {t('BACK', 'رجوع')}
      </button>

      {/* Section header */}
      <div className="flex items-center gap-2 mb-1">
        <span className="text-[10px] px-2 py-0.5 rounded font-mono font-bold tracking-wider" style={{ backgroundColor: `${colors.primary}15`, color: colors.primary }}>ACADEMY</span>
      </div>
      <h2 className={`text-2xl sm:text-3xl font-bold text-white mb-1 ${fontFamily === 'DECORATIVE' ? 'font-mono' : ''}`}>
        {t('Courses', 'الدورات')}
      </h2>
      <p className="text-sm text-[#666] mb-6">
        {t('Explain the certificates and courses you have completed for free', 'شرح الشهادات والدورات التي أكملتها مجاناً')}
      </p>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {[1,2,3,4].map(i => (
            <div key={i} className="h-48 rounded-xl bg-[#161616] border border-[#2a2a2a] animate-pulse" />
          ))}
        </div>
      ) : courses.length === 0 ? (
        <div className="text-center py-16 rounded-xl border border-[#2a2a2a]" style={{ background: '#161616' }}>
          <GraduationCap className="w-10 h-10 text-[#333] mx-auto mb-3" />
          <p className="text-sm text-[#555]">{t('No courses available yet', 'لا توجد دورات متاحة حالياً')}</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {courses.map((course) => {
            const isPublished = course.published !== false;
            return (
              <div
                key={course.id}
                className="rounded-xl p-5 transition-all duration-300 card-lift relative"
                style={{
                  background: '#161616',
                  border: '1px solid #2a2a2a',
                  opacity: isPublished ? 1 : 0.5,
                  cursor: isPublished ? 'pointer' : 'not-allowed',
                }}
                onClick={() => { if (isPublished) openCourseDetail(course.id); }}
                onMouseEnter={e => {
                  if (isPublished) {
                    e.currentTarget.style.borderColor = colors.primary + '40';
                    e.currentTarget.style.boxShadow = '0 8px 32px rgba(0,0,0,0.3)';
                  }
                }}
                onMouseLeave={e => {
                  e.currentTarget.style.borderColor = '#2a2a2a';
                  e.currentTarget.style.boxShadow = 'none';
                }}
              >
                {/* Unpublished overlay badge */}
                {!isPublished && (
                  <div className="absolute top-3 right-3 flex items-center gap-1 px-2 py-0.5 rounded bg-amber-500/10 border border-amber-500/20">
                    <Lock className="w-3 h-3 text-amber-400" />
                    <span className="text-[9px] font-mono text-amber-400 font-bold">COMING SOON</span>
                  </div>
                )}

                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <GraduationCap className="w-4 h-4" style={{ color: colors.primary }} />
                    <span className={`text-[10px] px-2 py-0.5 rounded-full font-mono font-bold ${
                      course.price === 'FREE'
                        ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                        : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                    }`}>
                      {course.price === 'FREE' ? t('FREE', 'مجاني') : t('PAID', 'مدفوع')}
                    </span>
                  </div>
                  {course.company && (
                    <span className="text-[10px] text-[#555] font-mono">{course.company}</span>
                  )}
                </div>

                <h3 className={`font-semibold text-sm text-white mb-1.5 ${fontFamily === 'DECORATIVE' ? 'font-mono' : ''}`}>
                  {language === 'ar' && course.titleAr ? course.titleAr : course.title}
                </h3>

                {course.certName && (
                  <div className="flex items-center gap-1.5 mb-2">
                    <BookOpen className="w-3 h-3 text-[#555]" />
                    <span className="text-xs text-[#888]">{course.certName}</span>
                  </div>
                )}

                <p className="text-xs text-[#888] line-clamp-2 mb-4 leading-relaxed">
                  {language === 'ar' && course.descriptionAr ? course.descriptionAr : course.description}
                </p>

                <div className="flex items-center justify-between text-[11px] text-[#666] pt-3 border-t border-[#222]">
                  <div className="flex items-center gap-3">
                    {course.rating && (
                      <span className="flex items-center gap-1">
                        <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                        <span className="font-mono">{course.rating}</span>
                      </span>
                    )}
                    {course.students && (
                      <span className="flex items-center gap-1">
                        <Users className="w-3 h-3" />
                        <span className="font-mono">{course.students.toLocaleString()}</span>
                      </span>
                    )}
                  </div>
                  {course.presenter && (
                    <span className="text-[10px] text-[#555]">{course.presenter}</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
