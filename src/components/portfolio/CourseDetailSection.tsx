'use client';

import { useEffect, useState, useMemo, useCallback } from 'react';
import { usePortfolioStore } from '@/store/usePortfolioStore';
import {
  ChevronDown, ChevronRight, ChevronLeft, FileText, Play,
  Image, Link2, Code, Quote, Info, Clock, Copy, ExternalLink,
  Linkedin, Twitter, BookOpen, CheckCircle, Circle, Menu, X, ArrowLeft,
} from 'lucide-react';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { oneDark } from 'react-syntax-highlighter/dist/esm/styles/prism';
import DeepDiveBlock, { type DeepDiveData } from './DeepDiveModal';
import { getTextDir, renderBidiInline } from '@/lib/bidi';

interface TableBlockData {
  title?: string;
  headers: string[];
  rows: string[][];
}

interface LessonContentBlock {
  id: string;
  type: 'text' | 'heading' | 'code' | 'image' | 'link' | 'quote' | 'info' | 'table' | 'deepdive';
  content: string | null;
  heading: string | null;
  code: string | null;
  language: string | null;
  imageUrl: string | null;
  linkUrl: string | null;
  linkText: string | null;
  order: number;
}

interface Lesson {
  id: string;
  title: string;
  titleAr: string | null;
  duration: string | null;
  published?: boolean;
  content: LessonContentBlock[];
}

interface Module {
  id: string;
  title: string;
  titleAr: string | null;
  published?: boolean;
  lessons: Lesson[];
}

interface CourseData {
  id: string;
  title: string;
  titleAr: string | null;
  modules: Module[];
}

function getLessonIcon(firstContentType: string | undefined) {
  switch (firstContentType) {
    case 'video': return Play;
    case 'code': return Code;
    case 'image': return Image;
    case 'link': return Link2;
    case 'quote': return Quote;
    default: return FileText;
  }
}

export default function CourseDetailSection() {
  const {
    selectedCourseId, selectedLessonId, setSelectedLessonId,
    setActiveSection, language, getColors, t, fontFamily,
  openCourseDetail,
  } = usePortfolioStore();

  const colors = getColors();
  const isRTL = language === 'ar';

  const [courseData, setCourseData] = useState<CourseData | null>(null);
  const [loading, setLoading] = useState(true);
  const [expandedModules, setExpandedModules] = useState<Set<string>>(new Set());
  const [completedLessons, setCompletedLessons] = useState<Set<string>>(new Set());
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  // Load completed lessons from localStorage
  useEffect(() => {
    if (selectedCourseId) {
      try {
        const stored = localStorage.getItem(`course-progress-${selectedCourseId}`);
        if (stored) {
          setCompletedLessons(new Set(JSON.parse(stored)));
        }
      } catch {
        // ignore
      }
    }
  }, [selectedCourseId]);

  // Save completed lessons to localStorage
  useEffect(() => {
    if (selectedCourseId) {
      localStorage.setItem(
        `course-progress-${selectedCourseId}`,
        JSON.stringify([...completedLessons])
      );
    }
  }, [completedLessons, selectedCourseId]);

  // Fetch course data
  useEffect(() => {
    if (!selectedCourseId) return;
    let cancelled = false;
    const controller = new AbortController();
    (async () => {
      try {
        if (!cancelled) setLoading(true);
        const r = await fetch(`/api/courses/${selectedCourseId}`, { signal: controller.signal });
        const data = await r.json();
        if (cancelled) return;
        setCourseData(data);
        // Auto-expand the module containing the selected lesson (or first module)
        if (data.modules?.length > 0) {
          const activeLessonId = usePortfolioStore.getState().selectedLessonId;
          const matchingModule = activeLessonId
            ? data.modules.find((m: Module) => m.lessons?.some((l: Lesson) => l.id === activeLessonId))
            : null;
          setExpandedModules(new Set([(matchingModule || data.modules[0]).id]));
          // Auto-select first lesson if none selected (or if selected lesson doesn't belong to this course)
          if ((!activeLessonId || !matchingModule) && data.modules[0].lessons?.length > 0) {
            setSelectedLessonId(data.modules[0].lessons[0].id);
          }
        }
      } catch {
        // ignore
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; controller.abort(); };
  }, [selectedCourseId]);

  // Get flat list of all lessons for navigation
  const allLessons = useMemo(() => {
    if (!courseData) return [];
    return courseData.modules.flatMap(m => m.lessons);
  }, [courseData]);

  // Get current lesson index
  const currentLessonIndex = useMemo(() => {
    return allLessons.findIndex(l => l.id === selectedLessonId);
  }, [allLessons, selectedLessonId]);

  const currentLesson = useMemo(() => {
    if (!selectedLessonId || !courseData) return null;
    return allLessons.find(l => l.id === selectedLessonId) || null;
  }, [selectedLessonId, allLessons, courseData]);

  // Find module info for current lesson
  let currentModuleInfo: { moduleTitle: string; lessonIndex: number; totalLessons: number } | null = null;
  if (courseData && selectedLessonId) {
    for (const mod of courseData.modules) {
      const idx = mod.lessons.findIndex(l => l.id === selectedLessonId);
      if (idx !== -1) {
        currentModuleInfo = {
          moduleTitle: isRTL && mod.titleAr ? mod.titleAr : mod.title,
          lessonIndex: idx + 1,
          totalLessons: mod.lessons.length,
        };
        break;
      }
    }
  }

  // Progress calculation
  const totalLessonCount = allLessons.length;
  const progress = totalLessonCount === 0 ? 0 : Math.round((completedLessons.size / totalLessonCount) * 100);

  const toggleModule = useCallback((moduleId: string) => {
    setExpandedModules(prev => {
      const next = new Set(prev);
      if (next.has(moduleId)) {
        next.delete(moduleId);
      } else {
        next.add(moduleId);
      }
      return next;
    });
  }, []);

  const selectLesson = useCallback((lessonId: string) => {
    setSelectedLessonId(lessonId);
    setMobileSidebarOpen(false);
  }, [setSelectedLessonId]);

  const goNext = useCallback(() => {
    if (currentLessonIndex < allLessons.length - 1) {
      setSelectedLessonId(allLessons[currentLessonIndex + 1].id);
    }
  }, [currentLessonIndex, allLessons, setSelectedLessonId]);

  const goPrev = useCallback(() => {
    if (currentLessonIndex > 0) {
      setSelectedLessonId(allLessons[currentLessonIndex - 1].id);
    }
  }, [currentLessonIndex, allLessons, setSelectedLessonId]);

  const toggleComplete = useCallback(() => {
    if (!selectedLessonId) return;
    setCompletedLessons(prev => {
      const next = new Set(prev);
      if (next.has(selectedLessonId)) {
        next.delete(selectedLessonId);
      } else {
        next.add(selectedLessonId);
      }
      return next;
    });
  }, [selectedLessonId]);

  const handleCopyLink = useCallback(() => {
    if (typeof window !== 'undefined') {
      navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  }, []);

  const goBack = useCallback(() => {
    setActiveSection('courses');
  }, [setActiveSection]);

  // Render a single content block
  const renderBlock = (block: LessonContentBlock, idx: number) => {
    const key = `${block.id}-${idx}`;

    switch (block.type) {
      case 'heading': {
        const Tag = block.heading === 'H3' ? 'h3' : 'h2';
        const sizeClass = block.heading === 'H3' ? 'text-lg font-semibold' : 'text-xl font-bold';
        const dir = getTextDir(block.content);
        return (
          <Tag
            key={key}
            dir={dir}
            className={`${sizeClass} text-white mt-8 mb-3 leading-snug ${dir === 'rtl' ? 'text-right' : 'text-left'} ${fontFamily === 'DECORATIVE' ? 'font-mono' : ''}`}
            style={{ borderInlineStart: `3px solid ${colors.primary}`, paddingInlineStart: '12px' }}
          >
            {renderBidiInline(block.content || '')}
          </Tag>
        );
      }

      case 'text': {
        const dir = getTextDir(block.content);
        return (
          <p
            key={key}
            dir={dir}
            className={`text-[#d4d4d4] leading-8 mb-4 text-sm whitespace-pre-line ${dir === 'rtl' ? 'text-right' : 'text-left'}`}
          >
            {renderBidiInline(block.content || '')}
          </p>
        );
      }

      case 'code':
        return (
          <div key={key} dir="ltr" className="my-4 rounded-lg overflow-hidden border border-[#333]">
            <div className="flex items-center justify-between px-4 py-2 bg-[#1a1a1a] border-b border-[#333]">
              <span className="text-[10px] font-mono text-[#666] uppercase tracking-wider">
                {block.language || 'code'}
              </span>
              <button
                onClick={() => {
                  if (block.code) {
                    navigator.clipboard.writeText(block.code);
                  }
                }}
                className="text-[#555] hover:text-[#aaa] transition-colors"
                aria-label="Copy code"
              >
                <Copy className="w-3.5 h-3.5" />
              </button>
            </div>
            <SyntaxHighlighter
              language={block.language || 'text'}
              style={oneDark}
              customStyle={{
                margin: 0,
                padding: '16px',
                background: '#111',
                fontSize: '13px',
                lineHeight: '1.6',
              }}
              showLineNumbers
              lineNumberStyle={{ color: '#444', minWidth: '2.5em' }}
            >
              {block.code || ''}
            </SyntaxHighlighter>
          </div>
        );

      case 'image': {
        const captionDir = getTextDir(block.content);
        return (
          <div key={key} className="my-5">
            <img
              src={block.imageUrl || ''}
              alt={block.content || 'Lesson image'}
              className="rounded-lg max-w-full border border-[#2a2a2a]"
              loading="lazy"
            />
            {block.content && (
              <p
                dir={captionDir}
                className={`text-xs text-[#9a9a9a] mt-2 leading-relaxed ${captionDir === 'rtl' ? 'text-right' : 'text-left'}`}
              >
                {renderBidiInline(block.content)}
              </p>
            )}
          </div>
        );
      }

      case 'link':
        return (
          <a
            key={key}
            href={block.linkUrl || '#'}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-sm font-medium my-2 hover:underline transition-colors"
            style={{ color: colors.primary }}
          >
            {block.linkText || block.linkUrl}
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        );

      case 'quote': {
        const dir = getTextDir(block.content);
        return (
          <blockquote
            key={key}
            dir={dir}
            className={`my-4 py-3 px-4 rounded-lg bg-[#161616] italic text-[#d4d4d4] text-sm leading-8 whitespace-pre-line ${dir === 'rtl' ? 'text-right' : 'text-left'}`}
            style={{ borderInlineStart: `4px solid ${colors.primary}` }}
          >
            {renderBidiInline(block.content || '')}
          </blockquote>
        );
      }

      case 'info': {
        const dir = getTextDir(block.content);
        return (
          <div
            key={key}
            dir={dir}
            className={`my-4 flex gap-3 p-4 rounded-lg text-sm leading-8 ${dir === 'rtl' ? 'text-right' : 'text-left'}`}
            style={{ backgroundColor: 'rgba(59, 130, 246, 0.08)', border: '1px solid rgba(59, 130, 246, 0.22)' }}
          >
            <Info className="w-5 h-5 flex-shrink-0 mt-1.5" style={{ color: '#60a5fa' }} />
            <div className="text-[#d4d4d4] whitespace-pre-line flex-1 min-w-0">
              {renderBidiInline(block.content || '')}
            </div>
          </div>
        );
      }

      case 'table': {
        if (!block.content) return null;
        try {
          const table = JSON.parse(block.content) as TableBlockData;
          const dir = getTextDir(table.title || table.headers.join(' '));
          return (
            <div
              key={key}
              dir={dir}
              className="my-5 rounded-xl overflow-hidden border border-[#2c2c2c] bg-[#121212]"
            >
              {table.title && (
                <div
                  className={`px-4 py-2.5 text-xs sm:text-sm font-bold text-white bg-[#1a1a1a] border-b border-[#2a2a2a] ${
                    dir === 'rtl' ? 'text-right' : 'text-left'
                  }`}
                >
                  {renderBidiInline(table.title)}
                </div>
              )}
              <div className="overflow-x-auto">
                <table className={`w-full text-xs sm:text-sm border-collapse ${dir === 'rtl' ? 'text-right' : 'text-left'}`}>
                  <thead>
                    <tr className="bg-[#181818] border-b border-[#2a2a2a]">
                      {table.headers.map((h, hi) => (
                        <th key={hi} className="px-4 py-2.5 font-bold text-white whitespace-nowrap">
                          {renderBidiInline(h)}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {table.rows.map((row, ri) => (
                      <tr key={ri} className="border-b border-[#222] last:border-b-0 hover:bg-white/[0.02] transition-colors">
                        {row.map((cell, ci) => (
                          <td key={ci} className="px-4 py-2.5 text-[#d4d4d4] leading-7 align-top">
                            {renderBidiInline(cell)}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          );
        } catch {
          return null;
        }
      }

      case 'deepdive': {
        if (!block.content) return null;
        try {
          const parsed = JSON.parse(block.content) as DeepDiveData;
          return <DeepDiveBlock key={key} data={parsed} primaryColor={colors.primary} />;
        } catch {
          return null;
        }
      }

      default:
        return null;
    }
  };

  // Loading state
  if (loading) {
    return (
      <div className="px-6 sm:px-10 py-8" dir={isRTL ? 'rtl' : 'ltr'}>
        <div className="animate-pulse space-y-4">
          <div className="h-4 w-48 bg-[#1a1a1a] rounded" />
          <div className="h-8 w-96 bg-[#1a1a1a] rounded" />
          <div className="h-64 bg-[#161616] rounded-xl border border-[#2a2a2a]" />
        </div>
      </div>
    );
  }

  if (!courseData) {
    return (
      <div className="px-6 sm:px-10 py-8 text-center text-[#666]" dir={isRTL ? 'rtl' : 'ltr'}>
        {t('Course not found', 'الدورة غير موجودة')}
      </div>
    );
  }

  const courseTitle = isRTL && courseData.titleAr ? courseData.titleAr : courseData.title;
  const lessonTitle = currentLesson
    ? (isRTL && currentLesson.titleAr ? currentLesson.titleAr : currentLesson.title)
    : '';

  return (
    <div className="px-4 sm:px-6 md:px-8 lg:px-10 py-6" dir={isRTL ? 'rtl' : 'ltr'}>
      {/* Back button & breadcrumbs */}
      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={goBack}
            className="text-xs text-[#666] hover:text-[#aaa] font-mono flex items-center gap-1 transition-colors"
          >
            {isRTL ? <ChevronRight className="w-3.5 h-3.5" /> : <ArrowLeft className="w-3.5 h-3.5" />}
            {t('Courses', 'الدورات')}
          </button>
          <span className="text-[#333]">/</span>
          <span className="text-xs font-medium" style={{ color: colors.primary }}>
            {courseTitle}
          </span>
        </div>

        {/* Desktop nav buttons */}
        <div className="hidden sm:flex items-center gap-2">
          <button
            onClick={goPrev}
            disabled={currentLessonIndex <= 0}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-[#2a2a2a] text-[#aaa] hover:text-white hover:border-[#444] transition-all disabled:opacity-30 disabled:cursor-not-allowed"
          >
            {isRTL ? <ChevronRight className="w-3.5 h-3.5" /> : <ChevronLeft className="w-3.5 h-3.5" />}
            {t('Previous', 'السابق')}
          </button>
          <button
            onClick={goNext}
            disabled={currentLessonIndex >= allLessons.length - 1}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all disabled:opacity-30 disabled:cursor-not-allowed"
            style={{ backgroundColor: colors.primary, color: '#fff' }}
          >
            {t('Next Lesson', 'الدرس التالي')}
            {isRTL ? <ChevronLeft className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
          </button>
        </div>

        {/* Mobile: sidebar toggle + complete toggle */}
        <div className="flex sm:hidden items-center gap-2">
          <button
            onClick={toggleComplete}
            className="w-9 h-9 flex items-center justify-center rounded-lg border border-[#2a2a2a] text-[#aaa] hover:text-white transition-colors"
            aria-label={t('Toggle complete', 'تبديل الإكمال')}
          >
            {selectedLessonId && completedLessons.has(selectedLessonId)
              ? <CheckCircle className="w-4 h-4" style={{ color: '#22c55e' }} />
              : <Circle className="w-4 h-4" />
            }
          </button>
          <button
            onClick={() => setMobileSidebarOpen(true)}
            className="w-9 h-9 flex items-center justify-center rounded-lg border border-[#2a2a2a] text-[#aaa] hover:text-white transition-colors"
            aria-label={t('Course content', 'محتوى الكورس')}
          >
            <Menu className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Main layout: content + sidebar */}
      <div className="flex gap-6">
        {/* Main content area */}
        <div className="flex-1 min-w-0">
          <div
            className="rounded-xl p-5 sm:p-7"
            style={{ background: '#161616', border: '1px solid #222' }}
          >
            {/* Lesson title */}
            <h1
              className={`text-xl sm:text-2xl font-bold mb-4 ${fontFamily === 'DECORATIVE' ? 'font-mono' : ''}`}
              style={{ color: colors.primary }}
            >
              {lessonTitle}
            </h1>

            {/* Share toolbar */}
            <div className="flex items-center gap-3 mb-5 pb-5 border-b border-[#222]">
              <button
                onClick={handleCopyLink}
                className="flex items-center gap-1.5 text-[11px] text-[#666] hover:text-[#aaa] transition-colors font-mono"
              >
                <Copy className="w-3.5 h-3.5" />
                {copied ? t('Copied!', 'تم النسخ!') : t('Copy Link', 'نسخ الرابط')}
              </button>
              <button className="text-[#555] hover:text-[#aaa] transition-colors" aria-label="Share on LinkedIn">
                <Linkedin className="w-3.5 h-3.5" />
              </button>
              <button className="text-[#555] hover:text-[#aaa] transition-colors" aria-label="Share on Twitter">
                <Twitter className="w-3.5 h-3.5" />
              </button>

              {/* Desktop: complete toggle on right */}
              <div className="hidden sm:flex items-center ms-auto">
                <button
                  onClick={toggleComplete}
                  className="flex items-center gap-2 text-xs font-medium text-[#888] hover:text-white transition-colors"
                >
                  {selectedLessonId && completedLessons.has(selectedLessonId) ? (
                    <>
                      <CheckCircle className="w-4 h-4" style={{ color: '#22c55e' }} />
                      <span style={{ color: '#22c55e' }}>{t('Completed', 'مكتمل')}</span>
                    </>
                  ) : (
                    <>
                      <Circle className="w-4 h-4" />
                      <span>{t('Mark Complete', 'تحديد كمكتمل')}</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Info banner - module info */}
            {currentModuleInfo && (
              <div
                className="flex items-center gap-2.5 px-4 py-3 rounded-lg mb-6 text-xs"
                style={{ backgroundColor: 'rgba(59, 130, 246, 0.08)', border: '1px solid rgba(59, 130, 246, 0.15)' }}
              >
                <BookOpen className="w-4 h-4 flex-shrink-0" style={{ color: '#3b82f6' }} />
                <span className="text-[#aaa]">
                  {isRTL
                    ? `${t('Lesson', 'الدرس')} ${currentModuleInfo.lessonIndex} ${t('of', 'من')} ${currentModuleInfo.totalLessons} ${t('in this section', 'في هذا القسم')}: ${currentModuleInfo.moduleTitle}`
                    : `${t('Lesson', 'الدرس')} ${currentModuleInfo.lessonIndex} ${t('of', 'من')} ${currentModuleInfo.totalLessons} ${t('in this section', 'في هذا القسم')}: ${currentModuleInfo.moduleTitle}`
                  }
                </span>
              </div>
            )}

            {/* Duration */}
            {currentLesson?.duration && (
              <div className="flex items-center gap-1.5 mb-6 text-xs text-[#666] font-mono">
                <Clock className="w-3.5 h-3.5" />
                <span>{currentLesson.duration}</span>
              </div>
            )}

            {/* Content blocks */}
            {currentLesson?.content && currentLesson.content.length > 0 ? (
              <div className="space-y-1">
                {currentLesson.content
                  .sort((a, b) => a.order - b.order)
                  .map((block, idx) => renderBlock(block, idx))}
              </div>
            ) : (
              <p className="text-[#555] text-sm italic py-8 text-center">
                {t('No content available', 'لا يوجد محتوى متاح')}
              </p>
            )}

            {/* Bottom nav buttons (mobile) */}
            <div className="flex sm:hidden items-center justify-between mt-8 pt-5 border-t border-[#222]">
              <button
                onClick={goPrev}
                disabled={currentLessonIndex <= 0}
                className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium border border-[#2a2a2a] text-[#aaa] hover:text-white transition-all disabled:opacity-30"
              >
                {isRTL ? <ChevronRight className="w-3.5 h-3.5" /> : <ChevronLeft className="w-3.5 h-3.5" />}
                {t('Previous', 'السابق')}
              </button>
              <button
                onClick={goNext}
                disabled={currentLessonIndex >= allLessons.length - 1}
                className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium transition-all disabled:opacity-30"
                style={{ backgroundColor: colors.primary, color: '#fff' }}
              >
                {t('Next Lesson', 'الدرس التالي')}
                {isRTL ? <ChevronLeft className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
              </button>
            </div>
          </div>
        </div>

        {/* Right sidebar - Desktop */}
        <aside className="hidden lg:block w-[300px] flex-shrink-0">
          <div className="sticky top-6">
            <div
              className="rounded-xl overflow-hidden"
              style={{ background: '#161616', border: '1px solid #222' }}
            >
              {/* Sidebar header */}
              <div className="px-4 py-4 border-b border-[#222]">
                <h3 className={`text-sm font-bold text-white mb-3 ${fontFamily === 'DECORATIVE' ? 'font-mono' : ''}`}>
                  {t('Course Content', 'محتوى الكورس')}
                </h3>

                {/* Stats bar */}
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-mono font-bold" style={{ color: colors.primary }}>
                    {progress}%
                  </span>
                  <span
                    className="text-[10px] px-2 py-0.5 rounded-full font-mono font-bold tracking-wider"
                    style={{ backgroundColor: `${colors.primary}15`, color: colors.primary }}
                  >
                    {allLessons.length} {t('LESSONS', 'دروس')}
                  </span>
                </div>

                {/* Progress bar */}
                <div className="h-1 rounded-full bg-[#222] overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{ width: `${progress}%`, backgroundColor: colors.primary }}
                  />
                </div>
              </div>

              {/* Module list */}
              <div className="max-h-[calc(100vh-280px)] overflow-y-auto">
                {courseData.modules.map((mod, modIdx) => {
                  const isExpanded = expandedModules.has(mod.id);
                  const modTitle = isRTL && mod.titleAr ? mod.titleAr : mod.title;
                  const modLessonCount = mod.lessons.length;
                  const modCompletedCount = mod.lessons.filter(l => completedLessons.has(l.id)).length;

                  return (
                    <div key={mod.id} className="border-b border-[#1a1a1a] last:border-b-0" style={{ opacity: mod.published === false ? 0.5 : 1 }}>
                      {/* Module header */}
                      <button
                        onClick={() => { if (mod.published !== false) toggleModule(mod.id); }}
                        className="w-full flex items-center gap-2.5 px-4 py-3 text-left hover:bg-[#1a1a1a] transition-colors"
                        style={mod.published === false ? { cursor: 'not-allowed' } : {}}
                      >
                        <ChevronDown
                          className={`w-3.5 h-3.5 text-[#555] transition-transform duration-200 flex-shrink-0 ${isExpanded ? '' : '-rotate-90'}`}
                        />
                        <span className="text-xs font-medium text-[#ccc] flex-1 truncate">
                          {modIdx + 1}. {modTitle}
                          {mod.published === false && <span className="ml-2 text-[9px] font-mono text-amber-400">🔒</span>}
                        </span>
                        <span className="text-[10px] text-[#555] font-mono flex-shrink-0">
                          {modCompletedCount}/{modLessonCount}
                        </span>
                      </button>

                      {/* Lessons list */}
                      {isExpanded && (
                        <div className="pb-1">
                          {mod.lessons.map((lesson) => {
                            const isActive = lesson.id === selectedLessonId;
                            const isCompleted = completedLessons.has(lesson.id);
                            const lessonTitle = isRTL && lesson.titleAr ? lesson.titleAr : lesson.title;
                            const firstContent = lesson.content?.[0];
                            const IconComponent = getLessonIcon(firstContent?.type);

                            return (
                              <button
                                key={lesson.id}
                                onClick={() => { if (lesson.published !== false) selectLesson(lesson.id); }}
                                className={`w-full flex items-center gap-2.5 px-4 py-2.5 text-start transition-colors ${
                                  isActive
                                    ? ''
                                    : 'hover:bg-[#1a1a1a]'
                                }`}
                                style={Object.assign({},
                                  isActive ? {
                                    backgroundColor: `${colors.primary}08`,
                                    borderInlineStart: `3px solid ${colors.primary}`,
                                  } : {
                                    borderInlineStart: '3px solid transparent',
                                  },
                                  lesson.published === false ? { opacity: 0.5, cursor: 'not-allowed' } : {}
                                )}
                              >
                                {isCompleted ? (
                                  <CheckCircle className="w-3.5 h-3.5 flex-shrink-0" style={{ color: '#22c55e' }} />
                                ) : (
                                  <IconComponent className={`w-3.5 h-3.5 flex-shrink-0 ${isActive ? '' : 'text-[#555]'}`} style={isActive ? { color: colors.primary } : undefined} />
                                )}
                                <span className={`text-xs flex-1 truncate ${isActive ? 'text-white font-medium' : 'text-[#888]'}`}>
                                  {lessonTitle}
                                  {lesson.published === false && ' 🔒'}
                                </span>
                                {lesson.duration && (
                                  <span className="text-[10px] text-[#555] font-mono flex-shrink-0">
                                    {lesson.duration}
                                  </span>
                                )}
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </aside>
      </div>

      {/* Mobile sidebar overlay */}
      {mobileSidebarOpen && (
        <>
          <div
            className="lg:hidden fixed inset-0 bg-black/60 z-50"
            onClick={() => setMobileSidebarOpen(false)}
          />
          <div
            className="lg:hidden fixed bottom-0 inset-x-0 z-50 max-h-[75vh] rounded-t-2xl overflow-hidden flex flex-col"
            style={{ background: '#161616', border: '1px solid #222', borderBottom: 'none' }}
          >
            {/* Sheet handle */}
            <div className="flex items-center justify-between px-4 py-3 border-b border-[#222]">
              <div className="flex items-center gap-2">
                <div className="w-10 h-1 rounded-full bg-[#333] mx-auto" />
              </div>
              <button
                onClick={() => setMobileSidebarOpen(false)}
                className="text-[#666] hover:text-white transition-colors"
                aria-label={t('Close', 'إغلاق')}
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Mobile sidebar header */}
            <div className="px-4 py-3 border-b border-[#222]">
              <h3 className={`text-sm font-bold text-white mb-2 ${fontFamily === 'DECORATIVE' ? 'font-mono' : ''}`}>
                {t('Course Content', 'محتوى الكورس')}
              </h3>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-mono font-bold" style={{ color: colors.primary }}>
                  {progress}%
                </span>
                <span
                  className="text-[10px] px-2 py-0.5 rounded-full font-mono font-bold tracking-wider"
                  style={{ backgroundColor: `${colors.primary}15`, color: colors.primary }}
                >
                  {allLessons.length} {t('LESSONS', 'دروس')}
                </span>
              </div>
              <div className="h-1 rounded-full bg-[#222] overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{ width: `${progress}%`, backgroundColor: colors.primary }}
                />
              </div>
            </div>

            {/* Mobile module list */}
            <div className="overflow-y-auto flex-1">
              {courseData.modules.map((mod, modIdx) => {
                const isExpanded = expandedModules.has(mod.id);
                const modTitle = isRTL && mod.titleAr ? mod.titleAr : mod.title;
                const modLessonCount = mod.lessons.length;
                const modCompletedCount = mod.lessons.filter(l => completedLessons.has(l.id)).length;

                return (
                  <div key={mod.id} className="border-b border-[#1a1a1a]" style={{ opacity: mod.published === false ? 0.5 : 1 }}>
                    <button
                      onClick={() => { if (mod.published !== false) toggleModule(mod.id); }}
                      className="w-full flex items-center gap-2.5 px-4 py-3 text-left hover:bg-[#1a1a1a] transition-colors"
                      style={mod.published === false ? { cursor: 'not-allowed' } : {}}
                    >
                      <ChevronDown
                        className={`w-3.5 h-3.5 text-[#555] transition-transform duration-200 flex-shrink-0 ${isExpanded ? '' : '-rotate-90'}`}
                      />
                      <span className="text-xs font-medium text-[#ccc] flex-1 truncate">
                        {modIdx + 1}. {modTitle}
                        {mod.published === false && <span className="ml-2 text-[9px] font-mono text-amber-400">🔒</span>}
                      </span>
                      <span className="text-[10px] text-[#555] font-mono flex-shrink-0">
                        {modCompletedCount}/{modLessonCount}
                      </span>
                    </button>
                    {isExpanded && (
                      <div className="pb-1">
                        {mod.lessons.map((lesson) => {
                          const isActive = lesson.id === selectedLessonId;
                          const isCompleted = completedLessons.has(lesson.id);
                          const lessonTitle = isRTL && lesson.titleAr ? lesson.titleAr : lesson.title;
                          const firstContent = lesson.content?.[0];
                          const IconComponent = getLessonIcon(firstContent?.type);

                          return (
                            <button
                              key={lesson.id}
                              onClick={() => { if (lesson.published !== false) selectLesson(lesson.id); }}
                              className={`w-full flex items-center gap-2.5 px-4 py-2.5 text-start transition-colors ${
                                isActive ? '' : 'hover:bg-[#1a1a1a]'
                              }`}
                              style={Object.assign({},
                                isActive ? {
                                  backgroundColor: `${colors.primary}08`,
                                  borderInlineStart: `3px solid ${colors.primary}`,
                                } : {
                                  borderInlineStart: '3px solid transparent',
                                },
                                lesson.published === false ? { opacity: 0.5, cursor: 'not-allowed' } : {}
                              )}
                            >
                              {isCompleted ? (
                                <CheckCircle className="w-3.5 h-3.5 flex-shrink-0" style={{ color: '#22c55e' }} />
                              ) : (
                                <IconComponent className={`w-3.5 h-3.5 flex-shrink-0 ${isActive ? '' : 'text-[#555]'}`} style={isActive ? { color: colors.primary } : undefined} />
                              )}
                              <span className={`text-xs flex-1 truncate ${isActive ? 'text-white font-medium' : 'text-[#888]'}`}>
                                {lessonTitle}
                                {lesson.published === false && ' 🔒'}
                              </span>
                              {lesson.duration && (
                                <span className="text-[10px] text-[#555] font-mono flex-shrink-0">
                                  {lesson.duration}
                                </span>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </>
      )}
    </div>
  );
}